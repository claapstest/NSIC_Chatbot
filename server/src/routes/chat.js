const express = require("express");
const { chatComplete } = require("../llmClient");
const { retrieveContext, scoreChunks, getCompanyInfoBlock } = require("../knowledgeBase");
const { classifyIntent } = require("../retrieval");
const { buildSystemPrompt } = require("../systemPrompt");
const { normalizeLanguage } = require("../languages");
const { saveLead } = require("../leadsStore");
const { getSmallTalkReply } = require("../smallTalk");
const { buildRetrievalQuery } = require("../conversationContext");
const { decideQuestionScope } = require("../scopeGuard");
const { pickFaqs, buildRelatedLinks } = require("../enrichment");

const router = express.Router();

const sessions = new Map();

const STREAM_MIN_CHAR_LENGTH = 40;
const STREAM_BASE_MS = 35;
const STREAM_PAUSE_AFTER_PERIOD_MS = 260;
const STREAM_PAUSE_AFTER_COMMA_MS = 120;
const STREAM_PAUSE_AFTER_NEWLINE_MS = 180;
const STREAM_PAUSE_AFTER_TABLE_ROW_MS = 90;
const STREAM_PAUSE_AFTER_BOLD_MS = 120;
const STREAM_TABLE_WORD_MS = 20;
const STREAM_PACE_FULL_SPEED_CHARS = 900;
const STREAM_MIN_PACE = 1 / 5;

const STREAM_META_SEPARATOR = "\u001e";
const STREAM_PUNCT_RE = /[.,:;!?)\]}]/;

function isLlmReplyTurn(fromLlm, visibleReply) {
  return Boolean(fromLlm) && String(visibleReply || "").trim().length >= STREAM_MIN_CHAR_LENGTH;
}

function shouldStreamReply(fromLlm, visibleReply) {
  const text = String(visibleReply || "").trim();
  return fromLlm ? isLlmReplyTurn(fromLlm, text) : text.length > 0;
}

function isNumericPunct(s, i) {
  return /[.,]/.test(s[i]) && /\d/.test(s[i - 1] || "") && /\d/.test(s[i + 1] || "");
}

function isTableSeparatorLine(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
}

function tokenizeProse(s, tokens) {
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (s.startsWith("**", i)) {
      const close = s.indexOf("**", i + 2);
      if (close > i + 2) {
        tokens.push({ text: s.slice(i, close + 2), pauseExtraMs: STREAM_PAUSE_AFTER_BOLD_MS });
        i = close + 2;
        continue;
      }
    }
    if (/\s/.test(ch)) {
      let run = "";
      while (i < s.length && /\s/.test(s[i])) run += s[i++];
      tokens.push({ text: run, pauseExtraMs: 0 });
    } else if (STREAM_PUNCT_RE.test(ch) && !isNumericPunct(s, i)) {
      let run = "";
      while (i < s.length && STREAM_PUNCT_RE.test(s[i])) run += s[i++];
      const sentenceEnd = /[.!?]/.test(run);
      tokens.push({
        text: run,
        pauseExtraMs: sentenceEnd ? STREAM_PAUSE_AFTER_PERIOD_MS : STREAM_PAUSE_AFTER_COMMA_MS,
      });
    } else {
      let run = "";
      while (i < s.length && !/\s/.test(s[i]) && !s.startsWith("**", i) && (!STREAM_PUNCT_RE.test(s[i]) || isNumericPunct(s, i))) run += s[i++];
      if (!run) run = s[i++];
      tokens.push({ text: run, pauseExtraMs: 0 });
    }
  }
}

function tokenizeTableRow(line, tokens) {
  for (const part of line.match(/\s+|[^\s]+/g) || []) tokens.push({ text: part, pauseExtraMs: 0, table: true });
}

function splitStreamTokens(text) {
  const tokens = [];
  const lines = String(text || "").split("\n");
  lines.forEach((line, index) => {
    const isTableRow = line.trim().startsWith("|");
    if (isTableRow && isTableSeparatorLine(line)) {
      tokens.push({ text: line, pauseExtraMs: 0 });
    } else if (isTableRow) {
      tokenizeTableRow(line, tokens);
    } else {
      tokenizeProse(line, tokens);
    }
    if (index < lines.length - 1) {
      tokens.push({ text: "\n", pauseExtraMs: isTableRow ? STREAM_PAUSE_AFTER_TABLE_ROW_MS : STREAM_PAUSE_AFTER_NEWLINE_MS });
    }
  });
  return tokens.filter((t) => t.text.length > 0);
}

function streamPace(reply) {
  const length = String(reply || "").length;
  return length <= STREAM_PACE_FULL_SPEED_CHARS ? 1 : Math.max(STREAM_MIN_PACE, STREAM_PACE_FULL_SPEED_CHARS / length);
}

async function sendStreamReply(res, reply, meta) {
  res.status(200);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let closed = false;
  res.on("close", () => { closed = true; });

  const pace = streamPace(reply);
  for (const token of splitStreamTokens(reply)) {
    if (closed || res.writableEnded) break;
    res.write(token.text);
    const beat = /^\s+$/.test(token.text) ? 0 : token.table ? STREAM_TABLE_WORD_MS : STREAM_BASE_MS;
    const delay = Math.round((beat + token.pauseExtraMs) * pace);
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  }

  if (!closed && !res.writableEnded) {
    res.write(STREAM_META_SEPARATOR + JSON.stringify(meta || {}));
    res.end();
  }
}

const MAX_HISTORY_MESSAGES = 8;
const SESSION_TTL_MS = 1000 * 60 * 60 * 2;

function getSession(sessionId) {
  const existing = sessions.get(sessionId);
  if (existing) {
    existing.lastUsed = Date.now();
    return existing;
  }
  const fresh = { history: [], lastUsed: Date.now() };
  sessions.set(sessionId, fresh);
  return fresh;
}

setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.lastUsed > SESSION_TTL_MS) sessions.delete(id);
  }
}, 1000 * 60 * 10).unref();

const sessionLocks = new Map();

async function withSessionLock(sessionId, fn) {
  const prev = sessionLocks.get(sessionId) || Promise.resolve();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  sessionLocks.set(sessionId, prev.then(() => gate));
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (sessionLocks.get(sessionId) === gate) sessionLocks.delete(sessionId);
  }
}

async function parseStructuredReply(rawReplyText, sessionId) {
  let text = rawReplyText;
  const cards = [];

  const leadMatches = [...text.matchAll(/\[\[LEAD\]\]([\s\S]*?)\[\[\/LEAD\]\]/g)];
  for (const match of leadMatches) {
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed.name && (parsed.email || parsed.phone)) {
        await saveLead({ ...parsed, sessionId });
      }
    } catch (e) {}
  }
  text = text.replace(/\[\[LEAD\]\]([\s\S]*?)\[\[\/LEAD\]\]/g, "");

  let suggestions = [];
  const sugMatches = text.matchAll(/\[\[SUGGESTIONS\]\]([\s\S]*?)\[\[\/SUGGESTIONS\]\]/g);
  for (const match of sugMatches) {
    try {
      const parsed = JSON.parse(match[1]);
      if (Array.isArray(parsed)) {
        suggestions = parsed.map((s) => String(s).trim()).slice(0, 4);
      }
    } catch (e) {}
  }
  text = text.replace(/\[\[SUGGESTIONS\]\]([\s\S]*?)\[\[\/SUGGESTIONS\]\]/g, "");

  const leadFormMatches = text.matchAll(/\[\[LEAD_FORM\]\]([\s\S]*?)\[\[\/LEAD_FORM\]\]/g);
  for (const match of leadFormMatches) {
    try {
      const parsed = JSON.parse(match[1]);
      cards.push({ type: "leadForm", data: parsed });
    } catch (e) {
      cards.push({ type: "leadForm", data: { title: "Request Callback from NSIC" } });
    }
  }
  text = text.replace(/\[\[LEAD_FORM\]\]([\s\S]*?)\[\[\/LEAD_FORM\]\]/g, "");

  text = text.replace(/\[\[[A-Z_]+\]\][\s\S]*?\[\[\/[A-Z_]+\]\]/g, "").trim();
  text = text.replace(/\[\[[A-Z_]+\]\][\s\S]*/g, "").trim();
  text = text.replace(/\[\[[\s\S]*/g, "").trim();

  return { text, cards, suggestions };
}

function stripMarkdown(text) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*#{1,6}\s+/, ""))
    .join("\n")
    .trim();
}

function buildLocalKbFallback(query, scope) {
  if (scope === "company") {
    return `${getCompanyInfoBlock()}\n\n[[SUGGESTIONS]]["What is SPRS?","Raw Material Assistance","NTSC Training Centres"][[/SUGGESTIONS]]`;
  }
  const scored = scoreChunks(query).slice(0, 2);
  if (!scored.length) {
    return "I couldn't find verified information about that on the NSIC website. Please try asking about an NSIC scheme, SPRS, Raw Material Assistance, NTSC training centres, or contact details.";
  }
  const top = scored[0].chunk;
  const lines = top.text
    .split("\n")
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l && !/^(show your interest|customer login|fresh online|renewal online)/i.test(l))
    .slice(0, 5);
  const bullets = lines.map((l) => `- ${l.slice(0, 240)}`).join("\n");
  return `Here is what NSIC lists for **${top.title || top.name}**:\n\n${bullets}\n\nSource: ${top.url}\n\n[[SUGGESTIONS]]["How to apply for SPRS?","Contact NSIC Head Office","Request Callback"][[/SUGGESTIONS]]`;
}

router.post("/", async (req, res) => {
  try {
    const { sessionId, message, language: rawLanguage, retrievalHint: rawHint } = req.body || {};
    const language = normalizeLanguage(rawLanguage);
    const retrievalHint = typeof rawHint === "string" ? rawHint.trim().slice(0, 500) : "";

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId is required" });
    }
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }
    if (message.length > 2000) {
      return res.status(400).json({ error: "message is too long" });
    }

    const result = await withSessionLock(sessionId, async () => {
      const session = getSession(sessionId);
      session.history.push({ role: "user", content: message });
      if (session.history.length > MAX_HISTORY_MESSAGES) {
        session.history = session.history.slice(-MAX_HISTORY_MESSAGES);
      }

      const smallTalkReply = getSmallTalkReply(message, language);
      if (smallTalkReply) {
        session.history.push({ role: "assistant", content: smallTalkReply });
        if (session.history.length > MAX_HISTORY_MESSAGES) {
          session.history = session.history.slice(-MAX_HISTORY_MESSAGES);
        }
        return { visibleReply: smallTalkReply, shouldStream: shouldStreamReply(false, smallTalkReply), cards: [], suggestions: [], faqs: [], relatedLinks: [] };
      }

      const effectiveQuery = retrievalHint || message;
      const retrievalQuery = retrievalHint
        ? `${retrievalHint} ${buildRetrievalQuery(session.history)}`
        : buildRetrievalQuery(session.history);
      const kbContext = retrieveContext(retrievalQuery);
      const systemPrompt = buildSystemPrompt(kbContext, language);
      const gateIntent = classifyIntent(effectiveQuery);
      const previousHistory = session.history.slice(0, -1);

      let rawReply;
      let fromLlm = false;
      let visibleReply = "";
      let cards = [];
      let suggestions = [];

      if (gateIntent.intent === "counselling") {
        rawReply =
          'Please share your details below and an NSIC representative will get back to you. [[LEAD_FORM]]{"title":"Request Callback from NSIC"}[[/LEAD_FORM]] [[SUGGESTIONS]]["NSIC Head Office Contact","What is SPRS?","Raw Material Assistance"][[/SUGGESTIONS]]';
      } else {
        const scope = decideQuestionScope(effectiveQuery, gateIntent.intent, kbContext, previousHistory);
        if (scope === "out-of-scope") {
          rawReply =
            'I can only help with information from NSIC (National Small Industries Corporation Ltd.), such as MSME schemes, SPRS registration, Raw Material Assistance, MSME Global Mart, NTSC training centres, tenders, and office contacts. [[SUGGESTIONS]]["What is SPRS?","Raw Material Assistance","NTSC Training Centres"][[/SUGGESTIONS]]';
        } else if (scope === "no-source") {
          rawReply =
            'I couldn\'t find verified information about that in NSIC\'s available website data. Try asking about an NSIC scheme, SPRS, financing, marketing services, or NTSC training centres. [[SUGGESTIONS]]["What is SPRS?","NSIC Head Office Contact","Request Callback"][[/SUGGESTIONS]]';
        } else {
          const messages = [{ role: "system", content: systemPrompt }, ...session.history];
          try {
            rawReply = fromLlm = await chatComplete(messages);
            if (!/\[\[SUGGESTIONS\]\]/.test(rawReply)) {
              rawReply += '\n\n[[SUGGESTIONS]]["What is SPRS?","Raw Material Assistance","Request Callback"][[/SUGGESTIONS]]';
            }
          } catch (e) {
            console.error("[chat] LLM failed, using local KB fallback:", e.message);
            rawReply = buildLocalKbFallback(retrievalQuery, scope);
          }
        }
      }

      ({ text: visibleReply, cards, suggestions } = await parseStructuredReply(rawReply, sessionId));
      visibleReply = stripMarkdown(visibleReply);

      session.history.push({ role: "assistant", content: visibleReply });
      if (session.history.length > MAX_HISTORY_MESSAGES) {
        session.history = session.history.slice(-MAX_HISTORY_MESSAGES);
      }

      return {
        visibleReply,
        shouldStream: shouldStreamReply(fromLlm, visibleReply),
        cards,
        suggestions,
        faqs: language === "en" ? pickFaqs(effectiveQuery) : [],
        relatedLinks: buildRelatedLinks(retrievalQuery),
      };
    });

    const meta = {
      cards: result.cards,
      suggestions: result.suggestions,
      faqs: result.faqs,
      relatedLinks: result.relatedLinks,
    };

    if (result.shouldStream) {
      try {
        await sendStreamReply(res, result.visibleReply, meta);
        return;
      } catch (streamErr) {
        console.error("[chat] stream failed:", streamErr.message);
        if (res.headersSent) {
          if (!res.writableEnded) res.end();
          return;
        }
      }
    }

    res.json({
      reply: result.visibleReply,
      cards: result.cards,
      suggestions: result.suggestions,
      faqs: result.faqs,
      relatedLinks: result.relatedLinks,
    });
  } catch (err) {
    console.error("[chat] error:", err.message);
    res.status(500).json({
      error: "Sorry, something went wrong answering that. Please try again in a moment.",
    });
  }
});

module.exports = router;
module.exports.splitStreamTokens = splitStreamTokens;
module.exports.isLlmReplyTurn = isLlmReplyTurn;
module.exports.shouldStreamReply = shouldStreamReply;
module.exports.streamPace = streamPace;
module.exports.STREAM_META_SEPARATOR = STREAM_META_SEPARATOR;
