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
  ta: {
    greeting: "வணக்கம்! NSIC-க்கு வரவேற்கிறோம். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
    howAreYou: "நான் நலமாக இருக்கிறேன், கேட்டதற்கு நன்றி. NSIC பற்றி நீங்கள் என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?",
    thanks: "நல்வரவு! NSIC குறித்து மேலும் ஏதேனும் கேள்விகள் இருந்தால் கேளுங்கள்.",
    whoAreYou: "நான் NSIC AI உதவியாளர். NSIC திட்டங்கள், சிங்கிள் பாயிண்ட் பதிவு (SPRS), மூலப்பொருள் உதவி, MSME குளோபல் மார்ட், NTSC பயிற்சி மையங்கள் மற்றும் தொடர்பு விவரங்களில் உங்களுக்கு உதவ முடியும்.",
    help: "NSIC-ன் MSME திட்டங்கள், SPRS பதிவு, நிதி மற்றும் மூலப்பொருள் உதவி, சந்தைப்படுத்தல் சேவைகள், NTSC பயிற்சி மையங்கள், டெண்டர்கள் மற்றும் அலுவலக தொடர்புகள் குறித்து நான் உதவ முடியும். நீங்கள் எதைப் பற்றி அறிய விரும்புகிறீர்கள்?",
  },
  ml: {
    greeting: "നമസ്കാരം! NSIC-ലേക്ക് സ്വാഗതം. ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
    howAreYou: "ഞാൻ സുഖമായിരിക്കുന്നു, ചോദിച്ചതിന് നന്ദി. NSIC-യെക്കുറിച്ച് നിങ്ങൾക്ക് എന്താണ് അറിയേണ്ടത്?",
    thanks: "സ്വാഗതം! NSIC-യെക്കുറിച്ച് മറ്റെന്തെങ്കിലും ചോദ്യങ്ങളുണ്ടെങ്കിൽ ചോദിക്കൂ.",
    whoAreYou: "ഞാൻ NSIC AI അസിസ്റ്റന്റാണ്. NSIC പദ്ധതികൾ, സിംഗിൾ പോയിന്റ് രജിസ്ട്രേഷൻ (SPRS), അസംസ്കൃത വസ്തു സഹായം, MSME ഗ്ലോബൽ മാർട്ട്, NTSC പരിശീലന കേന്ദ്രങ്ങൾ, ഓഫീസ് വിലാസങ്ങൾ എന്നിവയിൽ എനിക്ക് സഹായിക്കാനാകും.",
    help: "NSIC-യുടെ MSME പദ്ധതികൾ, SPRS രജിസ്ട്രേഷൻ, ധനസഹായം, മാർക്കറ്റിംഗ് സേവനങ്ങൾ, NTSC പരിശീലന കേന്ദ്രങ്ങൾ, ടെൻഡറുകൾ, ഓഫീസ് വിവരങ്ങൾ എന്നിവയെക്കുറിച്ച് എനിക്ക് സഹായിക്കാനാകും. നിങ്ങൾക്ക് എന്താണ് അറിയേണ്ടത്?",
  },
  kn: {
    greeting: "ನಮಸ್ಕಾರ! NSIC ಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    howAreYou: "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಕೇಳಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. NSIC ಬಗ್ಗೆ ನೀವು ಏನು ತಿಳಿದುಕೊಳ್ಳಲು ಬಯಸುತ್ತೀರಿ?",
    thanks: "ಸ್ವಾಗತ! NSIC ಬಗ್ಗೆ ಬೇರೆ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ಕೇಳಿ.",
    whoAreYou: "ನಾನು NSIC AI ಸಹಾಯಕ. NSIC ಯೋಜನೆಗಳು, ಸಿಂಗಲ್ ಪಾಯಿಂಟ್ ನೋಂದಣಿ (SPRS), ಕಚ್ಚಾ ವಸ್ತುಗಳ ನೆರವು, MSME ಗ್ಲೋಬಲ್ ಮಾರ್ಟ್, NTSC ತರಬೇತಿ ಕೇಂದ್ರಗಳು ಮತ್ತು ಕಚೇರಿ ಸಂಪರ್ಕ ವಿವರಗಳಲ್ಲಿ ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.",
    help: "NSIC ಯ MSME ಯೋಜನೆಗಳು, SPRS ನೋಂದಣಿ, ಹಣಕಾಸು ಮತ್ತು ಕಚ್ಚಾ ವಸ್ತು ನೆರವು, ಮಾರುಕಟ್ಟೆ ಸೇವೆಗಳು, NTSC ತರಬೇತಿ ಕೇಂದ್ರಗಳು, ಟೆಂಡರ್‌ಗಳು ಮತ್ತು ಕಚೇರಿ ಸಂಪರ್ಕಗಳ ಬಗ್ಗೆ ನಾನು ಮಾಹಿತಿ ನೀಡಬಲ್ಲೆ. ನಿಮಗೆ ಯಾವ ಮಾಹಿತಿ ಬೇಕು?",
  },
};

function getSmallTalkReply(message, language = "en") {
  const text = String(message || "")
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");

  const lang = REPLIES[normalizeLanguage(language)] || REPLIES.en;

  if (/^(hi|hello|hey|hiya|good morning|good afternoon|good evening|namaste|namaskaram|vanakkam|namaskara)( there)?$/.test(text)) {
    return lang.greeting;
  }
  if (/^(how are you|how's it going|how are things)$/.test(text)) {
    return lang.howAreYou;
  }
  if (/^(thanks|thank you|thx|appreciate it|dhanyavaad|dhanyavad|nandri)$/.test(text)) {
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
