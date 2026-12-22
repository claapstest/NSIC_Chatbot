const express = require("express");
const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");
const { normalizeLanguage } = require("../languages");

const router = express.Router();

const NEURAL_VOICES = {
  en: "en-US-BrianMultilingualNeural",
  hi: "hi-IN-MadhurNeural",
  te: "te-IN-ShrutiNeural",
};

const MAX_CACHE_ENTRIES = 80;
const audioCache = new Map();

function getCachedAudio(key) {
  const hit = audioCache.get(key);
  if (!hit) return null;
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit;
}

function setCachedAudio(key, buf) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    audioCache.delete(oldest);
  }
  audioCache.set(key, buf);
}

async function synthesizeNeuralMp3(text, language) {
  const lang = normalizeLanguage(language);
  const voice = NEURAL_VOICES[lang] || NEURAL_VOICES.en;
  const clean = String(text || "")
    .replace(/https?:\/\/[^\s]+/g, "")
    .replace(/\|/g, ", ")
    .replace(/[-]{2,}/g, " ")
    .replace(/[*_`#]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);

  if (!clean) return null;

  const cacheKey = `${lang}:${clean}`;
  const cached = getCachedAudio(cacheKey);
  if (cached) return cached;

  // Optional external Indic-Speak server if configured (bodhan-ai/indic-speak requires GPU/Python)
  if (process.env.INDIC_SPEAK_API_URL) {
    try {
      const ext = await fetch(process.env.INDIC_SPEAK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ text: clean, language: lang }),
      });
      if (ext.ok) {
        const buf = Buffer.from(await ext.arrayBuffer());
        if (buf.length > 0) {
          setCachedAudio(cacheKey, buf);
          return buf;
        }
      }
    } catch (e) {
      console.warn("[tts] INDIC_SPEAK_API_URL failed, falling back to neural voice:", e.message);
    }
  }

  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(clean, { rate: "+0%", pitch: "+0Hz" });
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const buf = Buffer.concat(chunks);
    if (buf.length > 0) setCachedAudio(cacheKey, buf);
    return buf;
  } finally {
    try { tts.close(); } catch (e) {}
  }
}

async function handleTts(req, res) {
  try {
    const text = (req.method === "GET" ? req.query.text : req.body?.text) || "";
    const language = (req.method === "GET" ? req.query.lang || req.query.language : req.body?.language) || "en";

    if (!String(text).trim()) {
      return res.status(400).json({ error: "text is required" });
    }

    const buf = await synthesizeNeuralMp3(text, language);
    if (!buf || !buf.length) {
      return res.status(422).json({ error: "No speakable text" });
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(buf);
  } catch (err) {
    console.error("[tts] error:", err.message);
    res.status(502).json({ error: "TTS synthesis failed" });
  }
}

router.get("/", handleTts);
router.post("/", handleTts);

module.exports = router;
module.exports.NEURAL_VOICES = NEURAL_VOICES;
