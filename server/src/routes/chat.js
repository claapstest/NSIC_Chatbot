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

const LOCALIZED_MESSAGES = {
  en: {
    callback: "Please share your details below and an NSIC representative will get back to you.",
    callbackTitle: "Request Callback from NSIC",
    outOfScope: "This question is not related to NSIC. I can only help with information from NSIC (National Small Industries Corporation Ltd.), such as MSME schemes, SPRS registration, Raw Material Assistance, MSME Global Mart, NTSC training centres, tenders, and office contacts.",
    noSource: "I couldn't find verified information about that in NSIC's available website data. Try asking about an NSIC scheme, SPRS, financing, marketing services, or NTSC training centres.",
    kbHeader: (title) => `Here is the official NSIC information for **${title}**:`,
    sourceLabel: "Official page",
    suggestions: ["What is SPRS?", "Raw Material Assistance", "NTSC Training Centres"],
  },
  hi: {
    callback: "कृपया नीचे अपना विवरण साझा करें और NSIC प्रतिनिधि आपसे संपर्क करेंगे।",
    callbackTitle: "NSIC से कॉलबैक का अनुरोध करें",
    outOfScope: "मैं केवल NSIC (राष्ट्रीय लघु उद्योग निगम लिमिटेड) से संबंधित जानकारी में मदद कर सकता हूँ, जैसे MSME योजनाएं, SPRS पंजीकरण, कच्चा माल सहायता, MSME ग्लोबल मार्ट, NTSC प्रशिक्षण केंद्र, टेंडर और कार्यालय संपर्क।",
    noSource: "NSIC वेबसाइट के उपलब्ध डेटा में मुझे इस बारे में सत्यापित जानकारी नहीं मिली। कृपया किसी NSIC योजना, SPRS, वित्त, मार्केटिंग सेवा या NTSC प्रशिक्षण केंद्र के बारे में पूछें।",
    kbHeader: (title) => `**${title}** के लिए आधिकारिक NSIC जानकारी:`,
    sourceLabel: "आधिकारिक पृष्ठ",
    suggestions: ["SPRS क्या है?", "कच्चा माल सहायता", "NTSC प्रशिक्षण केंद्र"],
  },
  te: {
    callback: "దయచేసి మీ వివరాలను క్రింద నమోదు చేయండి, NSIC ప్రతినిధి మిమ్మల్ని సంప్రదిస్తారు.",
    callbackTitle: "NSIC నుండి కాల్‌బ్యాಕ್ అభ్యర్థించండి",
    outOfScope: "నేను కేవలం NSIC (నేషనల్ స్మాల్ ఇండస్ట్రీస్ కార్పొరేషన్ లిమిటెడ్) సమాచారంలో మాత్రమే సహాయపడగలను — ఉదాహరణకు MSME పథకాలు, SPRS రిజిస్ట్రేషన్, రా మెటీరియల్ సహాయం, MSME గ్లోబల్ మార్ట్, NTSC శిక్షణా కేంద్రాలు, టెండర్లు మరియు కార్యాలయ వివరాలు.",
    noSource: "NSIC వెబ్‌సైట్ డేటాలో దీనికి సంబంధించిన ధృవీకరించబడిన సమాచారం కనుగొనబడలేదు. దయచేసి NSIC పథకం, SPRS, ఆర్థిక సహాయం, మార్కెటింగ్ సేవలు లేదా NTSC శిక్షణా కేంద్రాల గురించి అడగండి.",
    kbHeader: (title) => `**${title}** గురించి అధికారిక NSIC సమాచారం:`,
    sourceLabel: "అధికారిక పేజీ",
    suggestions: ["SPRS అంటే ఏమిటి?", "రా మెటీరియల్ సహాయం", "NTSC శిక్షణా కేంద్రాలు"],
  },
  ta: {
    callback: "கீழே உங்கள் விவரங்களைப் பகிரவும், NSIC பிரதிநிதி உங்களைத் தொடர்பு கொள்வார்.",
    callbackTitle: "NSIC அழைப்புக்கு கோரவும்",
    outOfScope: "NSIC (தேசிய சிறு தொழில்கள் கழகம்) தொடர்பான தகவல்களில் மட்டுமே நான் உதவ முடியும் — MSME திட்டங்கள், SPRS பதிவு, மூலப்பொருள் உதவி, MSME குளோபல் மார்ட், NTSC பயிற்சி மையங்கள், டெண்டர்கள் மற்றும் அலுவலகத் தொடர்புகள்.",
    noSource: "NSIC இணையதளத் தரவில் இதற்கான சரிபார்க்கப்பட்ட தகவல் கிடைக்கவில்லை. NSIC திட்டம், SPRS, நிதி, சந்தைப்படுத்தல் சேவைகள் அல்லது NTSC பயிற்சி மையங்கள் பற்றி கேளுங்கள்.",
    kbHeader: (title) => `**${title}** குறித்த அதிகாரப்பூர்வ NSIC தகவல்:`,
    sourceLabel: "அதிகாரப்பூர்வ பக்கம்",
    suggestions: ["SPRS என்றால் என்ன?", "மூலப்பொருள் உதவி", "NTSC பயிற்சி மையங்கள்"],
  },
  ml: {
    callback: "ദയവായി നിങ്ങളുടെ വിവരങ്ങൾ താഴെ നൽകുക, ഒരു NSIC പ്രതിനിധി നിങ്ങളെ ബന്ധപ്പെടും.",
    callbackTitle: "NSIC കോൾബാക്ക് അഭ്യർത്ഥിക്കുക",
    outOfScope: "NSIC (നാഷണൽ സ്മോൾ ഇൻഡസ്ട്രീസ് കോർപ്പറേഷൻ ലിമിറ്റഡ്) സംബന്ധിച്ച വിവരങ്ങളിൽ മാത്രമേ എനിക്ക് സഹായിക്കാനാകൂ — MSME പദ്ധതികൾ, SPRS രജിസ്ട്രേഷൻ, അസംസ്കൃത വസ്തു സഹായം, MSME ഗ്ലോബൽ മാർട്ട്, NTSC പരിശീലന കേന്ദ്രങ്ങൾ, ടെൻഡറുകൾ, ഓഫീസ് വിലാസങ്ങൾ എന്നിവ.",
    noSource: "NSIC വെബ്‌സൈറ്റ് വിവരങ്ങളിൽ ഇതിനെക്കുറിച്ച് സ്ഥിരീകരിച്ച വിവരങ്ങൾ കണ്ടെത്താനായില്ല. ഒരു NSIC പദ്ധതി, SPRS, ധനസഹായം, മാർക്കറ്റിംഗ് സേവനങ്ങൾ, അല്ലെങ്കിൽ NTSC പരിശീലന കേന്ദ്രങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക.",
    kbHeader: (title) => `**${title}** സംബന്ധിച്ച ഔദ്യോഗിക NSIC വിവരങ്ങൾ:`,
    sourceLabel: "ഔദ്യോഗിക പേജ്",
    suggestions: ["SPRS എന്താണ്?", "അസംസ്കൃത വസ്തു സഹായം", "NTSC പരിശീലന കേന്ദ്രങ്ങൾ"],
  },
  kn: {
    callback: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಕೆಳಗೆ ಹಂಚಿಕೊಳ್ಳಿ, NSIC ಪ್ರತಿನಿಧಿ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.",
    callbackTitle: "NSIC ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಿ",
    outOfScope: "ನಾನು NSIC (ರಾಷ್ಟ್ರೀಯ ಸಣ್ಣ ಕೈಗಾರಿಕೆಗಳ ನಿಗಮ) ಮಾಹಿತಿಯಲ್ಲಿ ಮಾತ್ರ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ — MSME ಯೋಜನೆಗಳು, SPRS ನೋಂದಣಿ, ಕಚ್ಚಾ ವಸ್ತು ನೆರವು, MSME ಗ್ಲೋಬಲ್ ಮಾರ್ಟ್, NTSC ತರಬೇತಿ ಕೇಂದ್ರಗಳು, ಟೆಂಡರ್‌ಗಳು ಮತ್ತು ಕಚೇರಿ ಸಂಪರ್ಕಗಳು.",
    noSource: "NSIC ವೆಬ್‌ಸೈಟ್ ಡೇಟಾದಲ್ಲಿ ಇದರ ಬಗ್ಗೆ ಪರಿಶೀಲಿಸಿದ ಮಾಹಿತಿ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು NSIC ಯೋಜನೆ, SPRS, ಹಣಕಾಸು, ಮಾರುಕಟ್ಟೆ ಸೇವೆಗಳು ಅಥವಾ NTSC ತರಬೇತಿ ಕೇಂದ್ರಗಳ ಬಗ್ಗೆ ಕೇಳಿ.",
    kbHeader: (title) => `**${title}** ಕುರಿತು ಅಧಿಕೃತ NSIC ಮಾಹಿತಿ:`,
    sourceLabel: "ಅಧಿಕೃತ ಪುಟ",
    suggestions: ["SPRS ಎಂದರೇನು?", "ಕಚ್ಚಾ ವಸ್ತು ನೆರವು", "NTSC ತರಬೇತಿ ಕೇಂದ್ರಗಳು"],
  },
};

function buildLocalKbFallback(query, scope, language = "en") {
  const msg = LOCALIZED_MESSAGES[language] || LOCALIZED_MESSAGES.en;
  if (scope === "company") {
    return `${getCompanyInfoBlock()}\n\n[[SUGGESTIONS]]${JSON.stringify(msg.suggestions)}[[/SUGGESTIONS]]`;
  }
  const scored = scoreChunks(query).slice(0, 2);
  if (!scored.length) {
    return `${msg.noSource}\n\n[[SUGGESTIONS]]${JSON.stringify(msg.suggestions)}[[/SUGGESTIONS]]`;
  }
  const top = scored[0].chunk;
  const lines = top.text
    .split("\n")
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l && !/^(show your interest|customer login|fresh online|renewal online|previous|next)/i.test(l))
    .slice(0, 5);
  const bullets = lines.map((l) => `- ${l.slice(0, 260)}`).join("\n");
  return `${msg.kbHeader(top.title || top.name)}\n\n${bullets}\n\n${msg.sourceLabel}: ${top.url}\n\n[[SUGGESTIONS]]${JSON.stringify(msg.suggestions)}[[/SUGGESTIONS]]`;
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

      const locMsg = LOCALIZED_MESSAGES[language] || LOCALIZED_MESSAGES.en;

      let isOutOfScope = false;

      if (gateIntent.intent === "counselling") {
        rawReply =
          `${locMsg.callback} [[LEAD_FORM]]${JSON.stringify({ title: locMsg.callbackTitle })}[[/LEAD_FORM]] [[SUGGESTIONS]]${JSON.stringify(locMsg.suggestions)}[[/SUGGESTIONS]]`;
      } else {
        const scope = decideQuestionScope(effectiveQuery, gateIntent.intent, kbContext, previousHistory);
        if (scope === "out-of-scope") {
          isOutOfScope = true;
          rawReply =
            `${locMsg.outOfScope} [[SUGGESTIONS]]${JSON.stringify(locMsg.suggestions)}[[/SUGGESTIONS]]`;
        } else if (scope === "no-source") {
          rawReply =
            `${locMsg.noSource} [[SUGGESTIONS]]${JSON.stringify(locMsg.suggestions)}[[/SUGGESTIONS]]`;
        } else {
          const messages = [{ role: "system", content: systemPrompt }, ...session.history];
          try {
            rawReply = fromLlm = await chatComplete(messages);
            if (!/\[\[SUGGESTIONS\]\]/.test(rawReply)) {
              rawReply += `\n\n[[SUGGESTIONS]]${JSON.stringify(locMsg.suggestions)}[[/SUGGESTIONS]]`;
            }
          } catch (e) {
            console.error("[chat] LLM failed, using local KB fallback:", e.message);
            rawReply = buildLocalKbFallback(retrievalQuery, scope, language);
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
        faqs: !isOutOfScope && language === "en" ? pickFaqs(effectiveQuery) : [],
        relatedLinks: !isOutOfScope ? buildRelatedLinks(retrievalQuery) : [],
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
