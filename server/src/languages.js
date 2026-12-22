const SUPPORTED_LANGUAGES = {
  en: { code: "en", name: "English", nativeName: "English" },
  hi: { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  te: { code: "te", name: "Telugu", nativeName: "తెలుగు" },
};

function normalizeLanguage(lang) {
  const key = String(lang || "en").trim().toLowerCase();
  return SUPPORTED_LANGUAGES[key] ? key : "en";
}

function getLanguageInfo(lang) {
  return SUPPORTED_LANGUAGES[normalizeLanguage(lang)];
}

module.exports = { SUPPORTED_LANGUAGES, normalizeLanguage, getLanguageInfo };
