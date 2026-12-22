const { normalizeLanguage } = require("./languages");

const REPLIES = {
  en: {
    greeting: "Hi! Welcome to NSIC. How can I help you today?",
    howAreYou: "I’m doing well, thanks for asking. What would you like to know about NSIC?",
    thanks: "You’re welcome! Let me know if you have another question about NSIC.",
    whoAreYou: "I’m NSIC AI Assistant. I can help you with NSIC schemes, Single Point Registration (SPRS), Raw Material Assistance, MSME Global Mart, NTSC skill training, and office contact details.",
    help: "I can help you explore NSIC's MSME support schemes, SPRS registration, finance and raw material assistance, marketing & digital services, NTSC training centres, tenders, and office contacts. What are you looking for?",
  },
  hi: {
    greeting: "नमस्ते! NSIC में आपका स्वागत है। आज मैं आपकी क्या सहायता कर सकता हूँ?",
    howAreYou: "मैं ठीक हूँ, पूछने के लिए धन्यवाद। आप NSIC के बारे में क्या जानना चाहते हैं?",
    thanks: "आपका स्वागत है! यदि NSIC से जुड़ा कोई और प्रश्न हो तो पूछें।",
    whoAreYou: "मैं NSIC AI सहायक हूँ। मैं आपको NSIC योजनाओं, सिंगल पॉइंट रजिस्ट्रेशन (SPRS), रॉ मटेरियल सहायता, MSME ग्लोबल मार्ट, NTSC प्रशिक्षण केंद्रों और संपर्क विवरण में मदद कर सकता हूँ।",
    help: "मैं आपको NSIC की MSME योजनाओं, SPRS पंजीकरण, वित्त एवं कच्चे माल की सहायता, मार्केटिंग सेवाओं, NTSC प्रशिक्षण केंद्रों, टेंडर और कार्यालय संपर्क के बारे में बता सकता हूँ। आप क्या जानना चाहते हैं?",
  },
  te: {
    greeting: "నమస్కారం! NSIC కి స్వాగతం. ఈరోజు నేను మీకు ఎలా సహాయపడగలను?",
    howAreYou: "నేను బాగున్నాను, అడిగినందుకు ధన్యవాదాలు. NSIC గురించి మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?",
    thanks: "ధన్యవాదాలు! NSIC గురించి ఇంకా ఏమైనా ప్రశ్నలు ఉంటే అడగండి.",
    whoAreYou: "నేను NSIC AI అసిస్టెంట్. NSIC పథకాలు, సింగిల్ పాయింట్ రిజిస్ట్రేషన్ (SPRS), రా మెటీరియల్ సహాయం, MSME గ్లోబల్ మార్ట్, NTSC శిక్షణా కేంద్రాలు మరియు కార్యాలయ వివరాలలో నేను మీకు సహాయం చేయగలను.",
    help: "NSIC MSME పథకాలు, SPRS రిజిస్ట్రేషన్, ఆర్థిక సహాయం, మార్కెటింగ్ సేవలు, NTSC శిక్షణా కేంద్రాలు, టెండర్లు మరియు కార్యాలయ వివరాల గురించి నేను సమాచారం అందించగలను. మీకు ఏ వివరాలు కావాలి?",
  },
};

function getSmallTalkReply(message, language = "en") {
  const text = String(message || "")
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");

  const lang = REPLIES[normalizeLanguage(language)] || REPLIES.en;

  if (/^(hi|hello|hey|hiya|good morning|good afternoon|good evening|namaste|namaskaram)( there)?$/.test(text)) {
    return lang.greeting;
  }
  if (/^(how are you|how's it going|how are things)$/.test(text)) {
    return lang.howAreYou;
  }
  if (/^(thanks|thank you|thx|appreciate it|dhanyavaad|dhanyavad)$/.test(text)) {
    return lang.thanks;
  }
  if (/^(who are you|what are you)$/.test(text)) {
    return lang.whoAreYou;
  }
  if (/^(what can you do|how can you help|help)$/.test(text)) {
    return lang.help;
  }

  return "";
}

module.exports = { getSmallTalkReply };
