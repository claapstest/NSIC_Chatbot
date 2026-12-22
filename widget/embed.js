/**
 * NSIC Interactive AI Chatbot Widget (with Topic Carousel Dragbar)
 * Embed with a single script tag:
 * <script src="http://localhost:3000/widget/embed.js" data-api-base="http://localhost:3000"></script>
 */
(function () {
  "use strict";

  var currentScript =
    document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      return scripts[scripts.length - 1];
    })();

  var API_BASE =
    currentScript.getAttribute("data-api-base") ||
    currentScript.src.replace(/\/widget\/embed\.js.*$/, "") ||
    window.location.origin;

  var PROMPT_DATA = {
    schemes: {
      description: "Ask about NSIC MSME schemes, SPRS registration, finance, and marketing support",
      pills: [
        { label: "All", queries: [
          "What is the Single Point Registration Scheme (SPRS)?",
          "How does the Raw Material Assistance (RMA) scheme work?",
          "What is MSME Global Mart and its e-Marketing services?",
          "Tell me about the National SC and ST Hub (NSSH)",
          "What is the MSME SAARTHI Scheme?"
        ] },
        { label: "SPRS", queries: [
          "What is the Single Point Registration Scheme (SPRS)?",
          "What are the benefits of SPRS for Micro & Small Enterprises?",
          "How do I apply online for SPRS fresh or renewal registration?"
        ] },
        { label: "Finance & RMA", queries: [
          "How does Raw Material Assistance against Bank Guarantee work?",
          "What is the Bill Discounting Scheme against Bank Guarantee?",
          "Tell me about Credit Facilitation Through Bank",
          "What is the Input Material Support Scheme (IMSS)?",
          "What is Assistance to Wholesalers and Retail Traders (AWRT)?"
        ] },
        { label: "Marketing & Digital", queries: [
          "What are e-Marketing services through MSME Global Mart?",
          "What is the Marketing Facilitation Scheme (MFS)?",
          "Tell me about NSIC-MSME Aggregation Services",
          "How does NSIC support MSME participation in exhibitions?",
          "What are ICT Digital Services offered by NSIC?"
        ] },
        { label: "SC/ST Hub (NSSH)", queries: [
          "What is the National Scheduled Caste and Scheduled Tribe Hub (NSSH)?",
          "What support does NSSH provide to SC/ST entrepreneurs?"
        ] },
        { label: "International", queries: [
          "What are NSIC's International Cooperation Activities?",
          "How does NSIC help MSMEs in global exhibitions and delegations?"
        ] }
      ]
    },
    training: {
      description: "Explore skill development, NTSC centres, technology incubation, and testing labs",
      pills: [
        { label: "All", queries: [
          "Where are NSIC Technical Services Centres (NTSCs) located?",
          "What training programmes are offered at NTSC Okhla, New Delhi?",
          "What is NSIC's Technology Incubation (PPP Mode) programme?",
          "What is the Entrepreneurship Orientation Programme (EOP)?",
          "What services do NSIC Material Testing Labs provide?"
        ] },
        { label: "NTSC Centres", queries: [
          "Tell me about NTSC Okhla, New Delhi",
          "What courses are offered at NTSC Hyderabad?",
          "Tell me about NTSC Chennai and NTSC Howrah",
          "What training is available at NTSC Aligarh and NTSC Rajkot?",
          "Tell me about NTSC Neemka, Faridabad and NTSC Rajpura"
        ] },
        { label: "Incubation & EOP", queries: [
          "How does Technology Incubation in PPP Mode work?",
          "What is the Entrepreneurship Orientation Programme (EOP)?"
        ] },
        { label: "Testing Labs", queries: [
          "What accreditation do NSIC Material Testing Labs hold?",
          "Which NTSC centres have Material Testing Labs?"
        ] }
      ]
    },
    tenders: {
      description: "Find current tenders, project profiles, GST awareness, and MSME resources",
      pills: [
        { label: "All", queries: [
          "Where can I find current NSIC tenders?",
          "What project profiles are available on NSIC?",
          "What GST awareness resources does NSIC provide?",
          "Where can I download NSIC application forms?"
        ] },
        { label: "Tenders", queries: [
          "Where can I find current NSIC tenders?",
          "What is NSIC's Annual Procurement Plan?"
        ] },
        { label: "Project Profiles", queries: [
          "What project profiles are available on NSIC?",
          "Where can I find NSIC study reports and e-newsletters?"
        ] }
      ]
    },
    corporate: {
      description: "Learn about NSIC, head office contact details, branch offices, and policies",
      pills: [
        { label: "All", queries: [
          "What is NSIC and what is its mission?",
          "What is the NSIC Head Office address and phone number?",
          "How can I find NSIC branch offices across India?",
          "What is NSIC's Grievance Redressal mechanism?"
        ] },
        { label: "Contact & Offices", queries: [
          "What is the NSIC Head Office address and working hours?",
          "How can I find NSIC branch offices across India?",
          "Who's Who in NSIC?"
        ] },
        { label: "Corporate & RTI", queries: [
          "How can I file an RTI with NSIC?",
          "Tell me about NSIC's Quality Policy and CSR Policy",
          "Where can I view NSIC Annual Reports?"
        ] }
      ]
    }
  };

  var SESSION_KEY = "nsic_chat_session_id";
  var LANG_KEY = "nsic_chat_lang";
  var VOICE_KEY = "nsic_chat_voice";
  var VOICE_LOCALES = {
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN",
    ta: "ta-IN",
    ml: "ml-IN",
    kn: "kn-IN"
  };
  var UI_TEXT = {
    en: {
      title: "NSIC Assistant",
      subtitle: "MSME Support & Schemes Guide",
      tabs: ["Schemes", "Training & NTSC", "Tenders & Info", "About & Offices"],
      welcomeTitle: 'Explore MSME Support with <span class="vv-accent">NSIC Assistant</span>',
      welcomeSub: "Get quick, accurate information on NSIC schemes, SPRS registration, finance, skill training, and offices.",
      callbackBtn: "Request NSIC Callback",
      callbackQuery: "I want to request a callback from an NSIC representative",
      placeholder: "Ask your query about NSIC schemes or services...",
      thinking: "NSIC AI is thinking",
      disclaimer: "NSIC Assistant is experimental & accuracy might vary",
      relatedTitle: "Related Links",
      faqTitle: "FAQs",
      interestedTitle: "You might be interested in:",
      errorGeneric: "Something went wrong. Please try again.",
      errorConnection: "Connection issue. Please verify server status.",
      formTitle: "Request Callback from NSIC",
      formBack: "Back to chat",
      formDesc: "Share your details to request a callback from an NSIC representative.",
      formName: "Full name",
      formNamePh: "Enter your name",
      formPhone: "Mobile number",
      formPhonePh: "Enter your mobile number",
      formEmail: "Email address (optional)",
      formEmailPh: "Enter your email address",
      formInterest: "Scheme or service of interest",
      formInterestPh: "e.g. SPRS, Raw Material Assistance, NTSC Training",
      formSubmit: "Request callback",
      formAlert: "Please enter your name and phone number!",
      voiceGreeting: "Namaste! Welcome to NSIC Assistant. How can I help you with MSME schemes and services today?",
      voiceOn: "Voice enabled (click to mute)",
      voiceOff: "Voice muted (click to enable)",
      micTitle: "Speak your question",
      listenLabel: "Listen",
      stopLabel: "Stop",
      homeLabel: "Home"
    },
    hi: {
      title: "NSIC सहायक",
      subtitle: "MSME सहायता एवं योजना मार्गदर्शक",
      tabs: ["योजनाएं", "प्रशिक्षण व NTSC", "टेंडर व जानकारी", "परिचय व कार्यालय"],
      welcomeTitle: '<span class="vv-accent">NSIC सहायक</span> के साथ MSME सहायता जानें',
      welcomeSub: "NSIC योजनाओं, SPRS पंजीकरण, वित्त, कौशल प्रशिक्षण और कार्यालयों की सटीक जानकारी प्राप्त करें।",
      callbackBtn: "NSIC कॉलबैक का अनुरोध करें",
      callbackQuery: "मैं NSIC प्रतिनिधि से कॉलबैक का अनुरोध करना चाहता हूँ",
      placeholder: "NSIC योजनाओं या सेवाओं के बारे में पूछें...",
      thinking: "NSIC AI सोच रहा है",
      disclaimer: "NSIC सहायक प्रयोगात्मक है और सटीकता भिन्न हो सकती है",
      relatedTitle: "संबंधित लिंक",
      faqTitle: "सामान्य प्रश्न",
      interestedTitle: "आप इनमें भी रुचि ले सकते हैं:",
      errorGeneric: "कुछ गड़बड़ हो गई। कृपया पुनः प्रयास करें।",
      errorConnection: "कनेक्शन समस्या। कृपया सर्वर स्थिति जांचें।",
      formTitle: "NSIC से कॉलबैक का अनुरोध करें",
      formBack: "चैट पर वापस जाएं",
      formDesc: "NSIC प्रतिनिधि से कॉलबैक पाने के लिए अपना विवरण साझा करें।",
      formName: "पूरा नाम",
      formNamePh: "अपना नाम दर्ज करें",
      formPhone: "मोबाइल नंबर",
      formPhonePh: "अपना मोबाइल नंबर दर्ज करें",
      formEmail: "ईमेल पता (वैकल्पिक)",
      formEmailPh: "अपना ईमेल पता दर्ज करें",
      formInterest: "रुचि की योजना या सेवा",
      formInterestPh: "जैसे SPRS, कच्चा माल सहायता, NTSC प्रशिक्षण",
      formSubmit: "कॉलबैक अनुरोध भेजें",
      formAlert: "कृपया अपना नाम और मोबाइल नंबर दर्ज करें!",
      voiceGreeting: "नमस्ते! NSIC सहायक में आपका स्वागत है। आज मैं MSME योजनाओं और सेवाओं में आपकी क्या सहायता कर सकता हूँ?",
      voiceOn: "आवाज़ चालू है (म्यूट करने के लिए क्लिक करें)",
      voiceOff: "आवाज़ बंद है (चालू करने के लिए क्लिक करें)",
      micTitle: "बोलकर पूछें",
      listenLabel: "सुनें",
      stopLabel: "रोकें",
      homeLabel: "होम"
    },
    te: {
      title: "NSIC అసిస్టెంట్",
      subtitle: "MSME సహాయం & పథకాల మార్గదర్శి",
      tabs: ["పథకాలు", "శిక్షణ & NTSC", "టెండర్లు & సమాచారం", "గురించి & కార్యాలయాలు"],
      welcomeTitle: '<span class="vv-accent">NSIC అసిస్టెంట్</span>తో MSME సహాయాన్ని తెలుసుకోండి',
      welcomeSub: "NSIC పథకాలు, SPRS రిజిస్ట్రేషన్, ఆర్థిక సహాయం, నైపుణ్య శిక్షణ మరియు కార్యాలయాలపై త్వరగా సమాచారం పొందండి.",
      callbackBtn: "NSIC కాల్‌బ్యాಕ್ అభ్యర్థించండి",
      callbackQuery: "నేను NSIC ప్రతినిధి నుండి కాల్‌బ్యాಕ್ అభ్యర్థించాలనుకుంటున్నాను",
      placeholder: "NSIC పథకాలు లేదా సేవల గురించి అడగండి...",
      thinking: "NSIC AI ఆలోచిస్తోంది",
      disclaimer: "NSIC అసిస్టెంట్ ప్రయోగాత్మకమైనది & ఖచ్చితత్వం మారవచ్చు",
      relatedTitle: "సంబంధిత లింకులు",
      faqTitle: "తరచుగా అడిగే ప్రశ్నలు",
      interestedTitle: "మీకు ఇవి కూడా ఉపయోగపడవచ్చు:",
      errorGeneric: "ఏదో పొరపాటు జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
      errorConnection: "కనెక్షన్ సమస్య. దయచేసి సర్వర్ స్థితిని తనిఖీ చేయండి.",
      formTitle: "NSIC నుండి కాల్‌బ్యాక్ అభ్యర్థించండి",
      formBack: "చాట్‌కు తిరిగి వెళ్ళండి",
      formDesc: "NSIC ప్రతినిధి నుండి కాల్‌బ్యాಕ್ పొందడానికి మీ వివరాలను నమోదు చేయండి.",
      formName: "పూర్తి పేరు",
      formNamePh: "మీ పేరు నమోదు చేయండి",
      formPhone: "మొబైల్ నంబర్",
      formPhonePh: "మీ మొబైల్ నంబర్ నమోదు చేయండి",
      formEmail: "ఈమెయిల్ చిరునామా (ఐచ్ఛికం)",
      formEmailPh: "మీ ఈమెయిల్ చిరునామా నమోదు చేయండి",
      formInterest: "ఆసక్తి ఉన్న పథకం లేదా సేవ",
      formInterestPh: "ఉదా. SPRS, రా మెటీరియల్ సహాయం, NTSC శిక్షణ",
      formSubmit: "కాల్‌బ్యాಕ್ అభ్యర్థించండి",
      formAlert: "దయచేసి మీ పేరు మరియు ఫోన్ నంబర్ నమోదు చేయండి!",
      voiceGreeting: "నమస్కారం! NSIC అసిస్టెంట్‌కు స్వాగతం. MSME పథకాలు మరియు సేవలలో నేను మీకు ఎలా సహాయపడగలను?",
      voiceOn: "వాయిస్ ఆన్‌లో ఉంది (మ్యూట్ చేయడానికి క్లిక్ చేయండి)",
      voiceOff: "వాయిస్ మ్యూట్‌లో ఉంది (ఆన్ చేయడానికి క్లిక్ చేయండి)",
      micTitle: "మాట్లాడి అడగండి",
      listenLabel: "వినండి",
      stopLabel: "ఆపండి",
      homeLabel: "హోమ్"
    },
    ta: {
      title: "NSIC உதவியாளர்",
      subtitle: "MSME உதவி & திட்டங்கள் வழிகாட்டி",
      tabs: ["திட்டங்கள்", "பயிற்சி & NTSC", "டெண்டர்கள் & தகவல்", "பற்றி & அலுவலகங்கள்"],
      welcomeTitle: '<span class="vv-accent">NSIC உதவியாளர்</span> மூலம் MSME உதவியை அறியுங்கள்',
      welcomeSub: "NSIC திட்டங்கள், SPRS பதிவு, நிதி, திறன் பயிற்சி மற்றும் அலுவலகங்கள் பற்றிய தகவல்களை உடனுக்குடன் பெறுங்கள்.",
      callbackBtn: "NSIC அழைப்புக்கு கோரவும்",
      callbackQuery: "NSIC பிரதிநிதியிடமிருந்து திரும்ப அழைப்பைக் கோர விரும்புகிறேன்",
      placeholder: "NSIC திட்டங்கள் அல்லது சேவைகள் பற்றி கேளுங்கள்...",
      thinking: "NSIC AI சிந்திக்கிறது",
      disclaimer: "NSIC உதவியாளர் சோதனை நிலையில் உள்ளது; துல்லியம் மாறுபடலாம்",
      relatedTitle: "தொடர்புடைய இணைப்புகள்",
      faqTitle: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
      interestedTitle: "இவற்றிலும் நீங்கள் ஆர்வமாக இருக்கலாம்:",
      errorGeneric: "ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
      errorConnection: "இணைப்புப் பிரச்சனை. சர்வர் நிலையைச் சரிபார்க்கவும்.",
      formTitle: "NSIC அழைப்புக்கு கோரவும்",
      formBack: "அரட்டைக்குத் திரும்பு",
      formDesc: "NSIC பிரதிநிதியிடமிருந்து அழைப்பு பெற உங்கள் விவரங்களைப் பகிரவும்.",
      formName: "முழுப் பெயர்",
      formNamePh: "உங்கள் பெயரை உள்ளிடவும்",
      formPhone: "மொபைல் எண்",
      formPhonePh: "உங்கள் மொபைல் எண்ணை உள்ளிடவும்",
      formEmail: "மின்னஞ்சல் முகவரி (விருப்பத்தேர்வு)",
      formEmailPh: "உங்கள் மின்னஞ்சலை உள்ளிடவும்",
      formInterest: "ஆர்வமுள்ள திட்டம் அல்லது சேவை",
      formInterestPh: "எ.கா. SPRS, மூலப்பொருள் உதவி, NTSC பயிற்சி",
      formSubmit: "அழைப்பு கோரவும்",
      formAlert: "உங்கள் பெயர் மற்றும் தொலைபேசி எண்ணை உள்ளிடவும்!",
      voiceGreeting: "வணக்கம்! NSIC உதவியாளருக்கு வரவேற்கிறோம். MSME திட்டங்கள் மற்றும் சேவைகளில் நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
      voiceOn: "குரல் இயக்கத்தில் உள்ளது (முடக்க கிளிக் செய்யவும்)",
      voiceOff: "குரல் முடக்கப்பட்டுள்ளது (இயக்க கிளிக் செய்யவும்)",
      micTitle: "பேசி கேளுங்கள்",
      listenLabel: "கேளுங்கள்",
      stopLabel: "நிறுத்து",
      homeLabel: "முகப்பு"
    },
    ml: {
      title: "NSIC അസിസ്റ്റന്റ്",
      subtitle: "MSME സഹായവും പദ്ധതികളും",
      tabs: ["പദ്ധതികൾ", "പരിശീലനം & NTSC", "ടെൻഡറുകൾ & വിവരങ്ങൾ", "കുറിച്ച് & ഓഫീസുകൾ"],
      welcomeTitle: '<span class="vv-accent">NSIC അസിസ്റ്റന്റ്</span> വഴി MSME സഹായം അറിയൂ',
      welcomeSub: "NSIC പദ്ധതികൾ, SPRS രജിസ്ട്രേഷൻ, ധനസഹായം, നൈപുണ്യ പരിശീലനം, ഓഫീസുകൾ എന്നിവയെക്കുറിച്ചുള്ള വിവരങ്ങൾ നേടൂ.",
      callbackBtn: "NSIC കോൾബാക്ക് അഭ്യർത്ഥിക്കുക",
      callbackQuery: "ഒരു NSIC പ്രതിനിധിയിൽ നിന്ന് കോൾബാക്ക് അഭ്യർത്ഥിക്കാൻ ഞാൻ ആഗ്രഹിക്കുന്നു",
      placeholder: "NSIC പദ്ധതികളെയോ സേവനങ്ങളെയോ കുറിച്ച് ചോദിക്കൂ...",
      thinking: "NSIC AI ചിന്തിക്കുന്നു",
      disclaimer: "NSIC അസിസ്റ്റന്റ് പരീക്ഷണാത്മകമാണ്; കൃത്യത വ്യത്യാസപ്പെടാം",
      relatedTitle: "ബന്ധപ്പെട്ട ലിങ്കുകൾ",
      faqTitle: "പതിവ് ചോദ്യങ്ങൾ",
      interestedTitle: "ഇവയിലും നിങ്ങൾക്ക് താൽപ്പര്യമുണ്ടാകാം:",
      errorGeneric: "എന്തോ പിശക് സംഭവിച്ചു. ദയവായി വീണ്ടും ശ്രമിക്കുക.",
      errorConnection: "കണക്ഷൻ പ്രശ്നം. സെർവർ നില പരിശോധിക്കുക.",
      formTitle: "NSIC കോൾബാക്ക് അഭ്യർത്ഥിക്കുക",
      formBack: "ചാറ്റിലേക്ക് മടങ്ങുക",
      formDesc: "NSIC പ്രതിനിധിയിൽ നിന്ന് കോൾബാക്ക് ലഭിക്കാൻ നിങ്ങളുടെ വിവരങ്ങൾ പങ്കിടുക.",
      formName: "മുഴുവൻ പേര്",
      formNamePh: "നിങ്ങളുടെ പേര് നൽകുക",
      formPhone: "മൊബൈൽ നമ്പർ",
      formPhonePh: "മൊബൈൽ നമ്പർ നൽകുക",
      formEmail: "ഇമെയിൽ വിലാസം (ഐച്ഛികം)",
      formEmailPh: "ഇമെയിൽ വിലാസം നൽകുക",
      formInterest: "താൽപ്പര്യമുള്ള പദ്ധതി അല്ലെങ്കിൽ സേവനം",
      formInterestPh: "ഉദാ. SPRS, അസംസ്കൃത വസ്തു സഹായം, NTSC പരിശീലനം",
      formSubmit: "കോൾബാക്ക് അഭ്യർത്ഥിക്കുക",
      formAlert: "ദയവായി നിങ്ങളുടെ പേരും ഫോൺ നമ്പറും നൽകുക!",
      voiceGreeting: "നമസ്കാരം! NSIC അസിസ്റ്റന്റിലേക്ക് സ്വാഗതം. MSME പദ്ധതികളിലും സേവനങ്ങളിലും ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
      voiceOn: "ശബ്ദം ഓണാണ് (മ്യൂട്ട് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക)",
      voiceOff: "ശബ്ദം മ്യൂട്ടാണ് (ഓണാക്കാൻ ക്ലിക്ക് ചെയ്യുക)",
      micTitle: "സംസാരിച്ച് ചോദിക്കുക",
      listenLabel: "കേൾക്കുക",
      stopLabel: "നിർത്തുക",
      homeLabel: "ഹോം"
    },
    kn: {
      title: "NSIC ಸಹಾಯಕ",
      subtitle: "MSME ನೆರವು ಮತ್ತು ಯೋಜನೆಗಳ ಮಾರ್ಗದರ್ಶಿ",
      tabs: ["ಯೋಜನೆಗಳು", "ತರಬೇತಿ & NTSC", "ಟೆಂಡರ್ & ಮಾಹಿತಿ", "ಬಗ್ಗೆ & ಕಚೇರಿಗಳು"],
      welcomeTitle: '<span class="vv-accent">NSIC ಸಹಾಯಕ</span>ದೊಂದಿಗೆ MSME ನೆರವು ಪಡೆಯಿರಿ',
      welcomeSub: "NSIC ಯೋಜನೆಗಳು, SPRS ನೋಂದಣಿ, ಹಣಕಾಸು, ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಕಚೇರಿಗಳ ಬಗ್ಗೆ ತ್ವರಿತ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.",
      callbackBtn: "NSIC ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಿ",
      callbackQuery: "ನಾನು NSIC ಪ್ರತಿನಿಧಿಯಿಂದ ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಲು ಬಯಸುತ್ತೇನೆ",
      placeholder: "NSIC ಯೋಜನೆಗಳು ಅಥವಾ ಸೇವೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ...",
      thinking: "NSIC AI ಯೋಚಿಸುತ್ತಿದೆ",
      disclaimer: "NSIC ಸಹಾಯಕ ಪ್ರಾಯೋಗಿಕವಾಗಿದೆ ಮತ್ತು ನಿಖರತೆ ಬದಲಾಗಬಹುದು",
      relatedTitle: "ಸಂಬಂಧಿತ ಲಿಂಕ್‌ಗಳು",
      faqTitle: "ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು",
      interestedTitle: "ನೀವು ಇವುಗಳಲ್ಲೂ ಆಸಕ್ತಿ ಹೊಂದಿರಬಹುದು:",
      errorGeneric: "ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      errorConnection: "ಸಂಪರ್ಕ ಸಮಸ್ಯೆ. ದಯವಿಟ್ಟು ಸರ್ವರ್ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
      formTitle: "NSIC ನಿಂದ ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಿ",
      formBack: "ಚಾಟ್‌ಗೆ ಹಿಂತിರುಗಿ",
      formDesc: "NSIC ಪ್ರತಿನಿಧಿಯಿಂದ ಕಾಲ್‌ಬ್ಯಾಕ್ ಪಡೆಯಲು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.",
      formName: "ಪೂರ್ಣ ಹೆಸರು",
      formNamePh: "ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
      formPhone: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      formPhonePh: "ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ",
      formEmail: "ಇಮೇಲ್ ವಿಳಾಸ (ಐಚ್ಛಿಕ)",
      formEmailPh: "ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ",
      formInterest: "ಆಸಕ್ತಿಯ ಯೋಜನೆ ಅಥವಾ ಸೇವೆ",
      formInterestPh: "ಉದಾ. SPRS, ಕಚ್ಚಾ ವಸ್ತು ನೆರವು, NTSC ತರಬೇತಿ",
      formSubmit: "ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಿ",
      formAlert: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ!",
      voiceGreeting: "ನಮಸ್ಕಾರ! NSIC ಸಹಾಯಕಕ್ಕೆ ಸ್ವಾಗತ. MSME ಯೋಜನೆಗಳು ಮತ್ತು ಸೇವೆಗಳಲ್ಲಿ ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
      voiceOn: "ಧ್ವನಿ ಆನ್ ಆಗಿದೆ (ಮ್ಯೂಟ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ)",
      voiceOff: "ಧ್ವನಿ ಮ್ಯೂಟ್ ಆಗಿದೆ (ಆನ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ)",
      micTitle: "ಮಾತನಾಡಿ ಕೇಳಿ",
      listenLabel: "ಕೇಳಿ",
      stopLabel: "ನಿಲ್ಲಿಸಿ",
      homeLabel: "ಮುಖಪುಟ"
    }
  };

  var PROMPT_TRANSLATIONS = {
    hi: {
      schemes: {
        description: "NSIC MSME योजनाओं, SPRS पंजीकरण, वित्त और मार्केटिंग सहायता के बारे में पूछें",
        pills: [
          { label: "सभी", queries: ["सिंगल पॉइंट रजिस्ट्रेशन स्कीम (SPRS) क्या है?", "रॉ मटेरियल असिस्टेंस (RMA) योजना कैसे काम करती है?", "MSME ग्लोबल मार्ट और इसकी ई-मार्केटिंग सेवाएं क्या हैं?", "राष्ट्रीय एससी और एसटी हब (NSSH) के बारे में बताएं", "MSME सारथी योजना क्या है?"] },
          { label: "SPRS", queries: ["सिंगल पॉइंट रजिस्ट्रेशन स्कीम (SPRS) क्या है?", "सूक्ष्म और लघु उद्यमों के लिए SPRS के क्या लाभ हैं?", "SPRS नए या नवीनीकरण पंजीकरण के लिए ऑनलाइन आवेदन कैसे करें?"] },
          { label: "वित्त व RMA", queries: ["बैंक गारंटी के विरुद्ध कच्चा माल सहायता कैसे काम करती है?", "बैंक गारंटी के विरुद्ध बिल डिस्काउंटिंग योजना क्या है?", "बैंक के माध्यम से क्रेडिट सुविधा के बारे में बताएं", "इनपुट मटेरियल सपोर्ट स्कीम (IMSS) क्या है?", "थोक और खुदरा व्यापारियों को सहायता (AWRT) क्या है?"] },
          { label: "मार्केटिंग व डिजिटल", queries: ["MSME ग्लोबल मार्ट के माध्यम से ई-मार्केटिंग सेवाएं क्या हैं?", "मार्केटिंग सुविधा योजना (MFS) क्या है?", "NSIC-MSME एग्रीगेशन सेवाओं के बारे में बताएं", "NSIC प्रदर्शनियों में MSME की भागीदारी का समर्थन कैसे करता है?", "NSIC द्वारा दी जाने वाली ICT डिजिटल सेवाएं क्या हैं?"] },
          { label: "SC/ST हब (NSSH)", queries: ["राष्ट्रीय अनुसूचित जाति और जनजाति हब (NSSH) क्या है?", "NSSH SC/ST उद्यमियों को क्या सहायता प्रदान करता है?"] },
          { label: "अंतर्राष्ट्रीय", queries: ["NSIC की अंतर्राष्ट्रीय सहयोग गतिविधियां क्या हैं?", "NSIC वैश्विक प्रदर्शनियों में MSME की मदद कैसे करता है?"] }
        ]
      },
      training: {
        description: "कौशल विकास, NTSC केंद्र, प्रौद्योगिकी ऊष्मायन और परीक्षण प्रयोगशालाएं देखें",
        pills: [
          { label: "सभी", queries: ["NSIC तकनीकी सेवा केंद्र (NTSC) कहां स्थित हैं?", "NTSC ओखला, नई दिल्ली में कौन से प्रशिक्षण कार्यक्रम हैं?", "NSIC का प्रौद्योगिकी ऊष्मायन (PPP मोड) कार्यक्रम क्या है?", "उद्यमिता उन्मुखीकरण कार्यक्रम (EOP) क्या है?", "NSIC सामग्री परीक्षण प्रयोगशालाएं क्या सेवाएं देती हैं?"] },
          { label: "NTSC केंद्र", queries: ["NTSC ओखला, नई दिल्ली के बारे में बताएं", "NTSC हैदराबाद में कौन से पाठ्यक्रम उपलब्ध हैं?", "NTSC चेन्नई और NTSC हावड़ा के बारे में बताएं", "NTSC अलीगढ़ और NTSC राजकोट में कौन सा प्रशिक्षण उपलब्ध है?", "NTSC नीमका, फरीदाबाद और NTSC राजपुरा के बारे में बताएं"] },
          { label: "ऊष्मायन व EOP", queries: ["PPP मोड में प्रौद्योगिकी ऊष्मायन कैसे काम करता है?", "उद्यमिता उन्मुखीकरण कार्यक्रम (EOP) क्या है?"] },
          { label: "परीक्षण प्रयोगशालाएं", queries: ["NSIC सामग्री परीक्षण प्रयोगशालाओं के पास कौन सी मान्यता है?", "किन NTSC केंद्रों में सामग्री परीक्षण प्रयोगशालाएं हैं?"] }
        ]
      },
      tenders: {
        description: "वर्तमान टेंडर, प्रोजेक्ट प्रोफाइल, GST जागरूकता और MSME संसाधन खोजें",
        pills: [
          { label: "सभी", queries: ["मैं वर्तमान NSIC टेंडर कहां देख सकता हूँ?", "NSIC पर कौन से प्रोजेक्ट प्रोफाइल उपलब्ध हैं?", "NSIC क्या GST जागरूकता संसाधन प्रदान करता है?", "मैं NSIC आवेदन पत्र कहां से डाउनलोड कर सकता हूँ?"] },
          { label: "टेंडर", queries: ["मैं वर्तमान NSIC टेंडर कहां देख सकता हूँ?", "NSIC की वार्षिक खरीद योजना क्या है?"] },
          { label: "प्रोजेक्ट प्रोफाइल", queries: ["NSIC पर कौन से प्रोजेक्ट प्रोफाइल उपलब्ध हैं?", "मैं NSIC अध्ययन रिपोर्ट और ई-न्यूज़लेटर कहां देख सकता हूँ?"] }
        ]
      },
      corporate: {
        description: "NSIC, मुख्य कार्यालय संपर्क विवरण, शाखा कार्यालयों और नीतियों के बारे में जानें",
        pills: [
          { label: "सभी", queries: ["NSIC क्या है और इसका मिशन क्या है?", "NSIC मुख्य कार्यालय का पता और फोन नंबर क्या है?", "मैं पूरे भारत में NSIC शाखा कार्यालय कैसे खोज सकता हूँ?", "NSIC की शिकायत निवारण प्रणाली क्या है?"] },
          { label: "संपर्क व कार्यालय", queries: ["NSIC मुख्य कार्यालय का पता और कार्य समय क्या है?", "मैं पूरे भारत में NSIC शाखा कार्यालय कैसे खोज सकता हूँ?", "NSIC में प्रमुख अधिकारी कौन हैं?"] },
          { label: "कॉर्पोरेट व RTI", queries: ["मैं NSIC में RTI कैसे दाखिल कर सकता हूँ?", "NSIC की गुणवत्ता नीति और CSR नीति के बारे में बताएं", "मैं NSIC की वार्षिक रिपोर्ट कहां देख सकता हूँ?"] }
        ]
      }
    },
    te: {
      schemes: {
        description: "NSIC MSME పథకాలు, SPRS రిజిస్ట్రేషన్, ఆర్థిక సహాయం మరియు మార్కెటింగ్ గురించి అడగండి",
        pills: [
          { label: "అన్నీ", queries: ["సింగిల్ పాయింట్ రిజిస్ట్రేషన్ స్కీమ్ (SPRS) అంటే ఏమిటి?", "రా మెటీరియల్ అసిస్టెన్స్ (RMA) పథకం ఎలా పనిచేస్తుంది?", "MSME గ్లోబల్ మార్ట్ మరియు దాని ఇ-మార్కెటింగ్ సేవలు ఏమిటి?", "నేషనల్ SC మరియు ST హబ్ (NSSH) గురించి చెప్పండి", "MSME సారథి పథకం అంటే ఏమిటి?"] },
          { label: "SPRS", queries: ["సింగిల్ పాయింట్ రిజిస్ట్రేషన్ స్కీమ్ (SPRS) అంటే ఏమిటి?", "సూక్ష్మ & చిన్న పరిశ్రమలకు SPRS ప్రయోజనాలు ఏమిటి?", "SPRS కొత్త లేదా పునరుద్ధరణ రిజిస్ట్రేషన్ కోసం ఆన్‌లైన్‌లో ఎలా దరఖాస్తు చేయాలి?"] },
          { label: "ఆర్థిక & RMA", queries: ["బ్యాంక్ గ్యారెంటీపై రా మెటీరియల్ సహాయం ఎలా పనిచేస్తుంది?", "బ్యాంక్ గ్యారెంటీపై బిల్ డిస్కౌంటింగ్ పథకం అంటే ఏమిటి?", "బ్యాంక్ ద్వారా క్రెడిట్ ఫెసిలిటేషన్ గురించి చెప్పండి", "ఇన్‌పుట్ మెటీరియల్ సపోర్ట్ స్కీమ్ (IMSS) అంటే ఏమిటి?", "హోల్‌సేలర్లు మరియు రిటైల్ వ్యాపారులకు సహాయం (AWRT) అంటే ఏమిటి?"] },
          { label: "మార్కెటింగ్ & డిజిటల్", queries: ["MSME గ్లోబల్ మార్ట్ ద్వారా ఇ-మార్కెటింగ్ సేవలు ఏమిటి?", "మార్కెటింగ్ ఫెసిలిటేషన్ స్కీమ్ (MFS) అంటే ఏమిటి?", "NSIC-MSME అగ్రిగేషన్ సేవల గురించి చెప్పండి", "ప్రదర్శనలలో MSMEల భాగస్వామ్యానికి NSIC ఎలా మద్దతు ఇస్తుంది?", "NSIC అందించే ICT డిజిటల్ సేవలు ఏమిటి?"] },
          { label: "SC/ST హబ్ (NSSH)", queries: ["నేషనల్ SC మరియు ST హబ్ (NSSH) అంటే ఏమిటి?", "SC/ST పారిశ్రామికవేత్తలకు NSSH ఎలాంటి సహాయం అందిస్తుంది?"] },
          { label: "అంతర్జాతీయ", queries: ["NSIC అంతర్జాతీయ సహకార కార్యకలాపాలు ఏమిటి?", "గ్లోబల్ ప్రదర్శనలలో MSMEలకు NSIC ఎలా సహాయపడుతుంది?"] }
        ]
      },
      training: {
        description: "నైపుణ్య అభివృద్ధి, NTSC కేంద్రాలు, టెక్నాలజీ ఇంక్యుబేషన్ మరియు టెస్టింగ్ ల్యాబ్‌లను చూడండి",
        pills: [
          { label: "అన్నీ", queries: ["NSIC టెక్నికల్ సర్వీసెస్ సెంటర్లు (NTSC) ఎక్కడ ఉన్నాయి?", "NTSC ఓఖ్లా, న్యూఢిల్లీలో ఏ శిక్షణా కార్యక్రమాలు ఉన్నాయి?", "NSIC టెక్నాలజీ ఇంక్యుబేషన్ (PPP మోడ్) కార్యక్రమం ఏమిటి?", "ఎంటర్‌ప్రెన్యూర్‌షిప్ ఓరియంటేషన్ ప్రోగ్రామ్ (EOP) అంటే ఏమిటి?", "NSIC మెటీరియల్ టెస్టింగ్ ల్యాబ్‌లు ఏ సేవలు అందిస్తాయి?"] },
          { label: "NTSC కేంద్రాలు", queries: ["NTSC ఓఖ్లా, న్యూఢిల్లీ గురించి చెప్పండి", "NTSC హైదరాబాద్‌లో ఏ కోర్సులు అందుబాటులో ఉన్నాయి?", "NTSC చెన్నై మరియు NTSC హౌరా గురించి చెప్పండి", "NTSC అలీగఢ్ మరియు NTSC రాజ్‌కోట్‌లో ఏ శిక్షణ అందుబాటులో ఉంది?", "NTSC నీమ్కా, ఫరీదాబాద్ మరియు NTSC రాజ్‌పురా గురించి చెప్పండి"] },
          { label: "ఇంక్యుబేషన్ & EOP", queries: ["PPP మోడ్‌లో టెక్నాలజీ ఇంక్యుబేషన్ ఎలా పనిచేస్తుంది?", "ఎంటర్‌ప్రెన్యూర్‌షిప్ ఓరియంటేషన్ ప్రోగ్రామ్ (EOP) అంటే ఏమిటి?"] },
          { label: "టెస్టింగ్ ల్యాబ్‌లు", queries: ["NSIC మెటీరియల్ టెస్టింగ్ ల్యాబ్‌లకు ఏ గుర్తింపు ఉంది?", "ఏ NTSC కేంద్రాలలో మెటీరియల్ టెస్టింగ్ ల్యాబ్‌లు ఉన్నాయి?"] }
        ]
      },
      tenders: {
        description: "ప్రస్తుత టెండర్లు, ప్రాజెక్ట్ ప్రొఫైల్స్, GST అవగాహన మరియు MSME వనరులను కనుగొనండి",
        pills: [
          { label: "అన్నీ", queries: ["ప్రస్తుత NSIC టెండర్లను నేను ఎక్కడ చూడగలను?", "NSICలో ఏ ప్రాజెక్ట్ ప్రొఫైల్స్ అందుబాటులో ఉన్నాయి?", "NSIC ఏ GST అవగాహన వనరులను అందిస్తుంది?", "NSIC దరఖాస్తు ఫారాలను నేను ఎక్కడ డౌన్‌లోడ్ చేసుకోవచ్చు?"] },
          { label: "టెండర్లు", queries: ["ప్రస్తుత NSIC టెండర్లను నేను ఎక్కడ చూడగలను?", "NSIC వార్షిక కొనుగోలు ప్రణాళిక ఏమిటి?"] },
          { label: "ప్రాజెక్ట్ ప్రొఫైల్స్", queries: ["NSICలో ఏ ప్రాజెక్ట్ ప్రొఫైల్స్ అందుబాటులో ఉన్నాయి?", "NSIC అధ్యయన నివేదికలు మరియు ఇ-న్యూస్‌లెటర్లను నేను ఎక్కడ చూడగలను?"] }
        ]
      },
      corporate: {
        description: "NSIC, ప్రధాన కార్యాలయ సంప్రదింపు వివరాలు, శాఖా కార్యాలయాలు మరియు విధానాల గురించి తెలుసుకోండి",
        pills: [
          { label: "అన్నీ", queries: ["NSIC అంటే ఏమిటి మరియు దాని లక్ష్యం ఏమిటి?", "NSIC ప్రధాన కార్యాలయ చిరునామా మరియు ఫోన్ నంబర్ ఏమిటి?", "భారతదేశం అంతటా NSIC శాఖా కార్యాలయాలను నేను ఎలా కనుగొనగలను?", "NSIC ఫిర్యాదుల పరిష్కార విధానం ఏమిటి?"] },
          { label: "సంప్రదింపు & కార్యాలయాలు", queries: ["NSIC ప్రధాన కార్యాలయ చిరునామా మరియు పని వేళలు ఏమిటి?", "భారతదేశం అంతటా NSIC శాఖా కార్యాలయాలను నేను ఎలా కనుగొనగలను?", "NSICలో ముఖ్య అధికారులు ఎవరు?"] },
          { label: "కార్పొరేట్ & RTI", queries: ["NSICలో నేను RTI ఎలా దాఖలు చేయగలను?", "NSIC నాణ్యత విధానం మరియు CSR విధానం గురించి చెప్పండి", "NSIC వార్షిక నివేదికలను నేను ఎక్కడ చూడగలను?"] }
        ]
      }
    },
    ta: {
      schemes: {
        description: "NSIC MSME திட்டங்கள், SPRS பதிவு, நிதி மற்றும் சந்தைப்படுத்தல் உதவி பற்றி கேளுங்கள்",
        pills: [
          { label: "அனைத்தும்", queries: ["சிங்கிள் பாயிண்ட் பதிவுத் திட்டம் (SPRS) என்றால் என்ன?", "மூலப்பொருள் உதவித் திட்டம் (RMA) எவ்வாறு செயல்படுகிறது?", "MSME குளோபல் மார்ட் மற்றும் அதன் இ-மார்க்கெட்டிங் சேவைகள் என்ன?", "தேசிய SC மற்றும் ST மையம் (NSSH) பற்றி கூறுங்கள்", "MSME சாரதி திட்டம் என்றால் என்ன?"] },
          { label: "SPRS", queries: ["சிங்கிள் பாயிண்ட் பதிவுத் திட்டம் (SPRS) என்றால் என்ன?", "சிறு மற்றும் குறு நிறுவனங்களுக்கு SPRS-ன் நன்மைகள் என்ன?", "SPRS புதிய அல்லது புதுப்பித்தல் பதிவுக்கு ஆன்லைனில் எவ்வாறு விண்ணப்பிப்பது?"] },
          { label: "நிதி & RMA", queries: ["வங்கி உத்தரவாதத்திற்கு எதிரான மூலப்பொருள் உதவி எவ்வாறு செயல்படுகிறது?", "வங்கி உத்தரவாதத்திற்கு எதிரான பில் தள்ளுபடி திட்டம் என்றால் என்ன?", "வங்கி மூலம் கடன் வசதி பற்றி கூறுங்கள்", "உள்ளீட்டுப் பொருள் ஆதரவுத் திட்டம் (IMSS) என்றால் என்ன?", "மொத்த மற்றும் சில்லறை வியாபாரிகளுக்கான உதவி (AWRT) என்றால் என்ன?"] },
          { label: "சந்தை & டிஜிட்டல்", queries: ["MSME குளோபல் மார்ட் மூலம் வழங்கப்படும் இ-மார்க்கெட்டிங் சேவைகள் என்ன?", "சந்தைப்படுத்தல் வசதி திட்டம் (MFS) என்றால் என்ன?", "NSIC-MSME ஒருங்கிணைப்பு சேவைகள் பற்றி கூறுங்கள்", "கண்காட்சிகளில் MSME பங்கேற்பை NSIC எவ்வாறு ஆதரிக்கிறது?", "NSIC வழங்கும் ICT டிஜிட்டல் சேவைகள் என்ன?"] },
          { label: "SC/ST மையம் (NSSH)", queries: ["தேசிய SC மற்றும் ST மையம் (NSSH) என்றால் என்ன?", "SC/ST தொழில்முனைவோருக்கு NSSH என்ன ஆதரவு வழங்குகிறது?"] },
          { label: "சர்வதேசம்", queries: ["NSIC-ன் சர்வதேச ஒத்துழைப்பு நடவடிக்கைகள் என்ன?", "உலகளாவிய கண்காட்சிகளில் MSME-களுக்கு NSIC எவ்வாறு உதவுகிறது?"] }
        ]
      },
      training: {
        description: "திறன் மேம்பாடு, NTSC மையங்கள், தொழில்நுட்ப அடைகாத்தல் மற்றும் சோதனை ஆய்வகங்களைப் பார்க்கவும்",
        pills: [
          { label: "அனைத்தும்", queries: ["NSIC தொழில்நுட்ப சேவை மையங்கள் (NTSC) எங்கே உள்ளன?", "NTSC ஓக்லா, புதுதில்லியில் என்ன பயிற்சித் திட்டங்கள் வழங்கப்படுகின்றன?", "NSIC-ன் தொழில்நுட்ப அடைகாத்தல் (PPP முறை) திட்டம் என்ன?", "தொழில்முனைவோர் நோக்குநிலைத் திட்டம் (EOP) என்றால் என்ன?", "NSIC பொருள் சோதனை ஆய்வகங்கள் என்ன சேவைகளை வழங்குகின்றன?"] },
          { label: "NTSC மையங்கள்", queries: ["NTSC ஓக்லா, புதுதில்லி பற்றி கூறுங்கள்", "NTSC ஹைதராபாத்தில் என்ன பாடப்பிரிவுகள் உள்ளன?", "NTSC சென்னை மற்றும் NTSC ஹவுரா பற்றி கூறுங்கள்", "NTSC அலிகார் மற்றும் NTSC ராஜ்கோட்டில் என்ன பயிற்சி உள்ளது?", "NTSC நீம்கா, ஃபரிதாபாத் மற்றும் NTSC ராஜ்புரா பற்றி கூறுங்கள்"] },
          { label: "அடைகாத்தல் & EOP", queries: ["PPP முறையில் தொழில்நுட்ப அடைகாத்தல் எவ்வாறு செயல்படுகிறது?", "தொழில்முனைவோர் நோக்குநிலைத் திட்டம் (EOP) என்றால் என்ன?"] },
          { label: "சோதனை ஆய்வகங்கள்", queries: ["NSIC பொருள் சோதனை ஆய்வகங்கள் என்ன அங்கீகாரம் பெற்றுள்ளன?", "எந்த NTSC மையங்களில் பொருள் சோதனை ஆய்வகங்கள் உள்ளன?"] }
        ]
      },
      tenders: {
        description: "தற்போதைய டெண்டர்கள், திட்ட சுயவிவரங்கள், GST விழிப்புணர்வு மற்றும் MSME வளங்களைக் கண்டறியவும்",
        pills: [
          { label: "அனைத்தும்", queries: ["தற்போதைய NSIC டெண்டர்களை நான் எங்கே பார்க்கலாம்?", "NSIC-ல் என்ன திட்ட சுயவிவரங்கள் கிடைக்கின்றன?", "NSIC என்ன GST விழிப்புணர்வு வளங்களை வழங்குகிறது?", "NSIC விண்ணப்பப் படிவங்களை நான் எங்கே பதிவிறக்கம் செய்யலாம்?"] },
          { label: "டெண்டர்கள்", queries: ["தற்போதைய NSIC டெண்டர்களை நான் எங்கே பார்க்கலாம்?", "NSIC-ன் வருடாந்திர கொள்முதல் திட்டம் என்ன?"] },
          { label: "திட்ட சுயவிவரங்கள்", queries: ["NSIC-ல் என்ன திட்ட சுயவிவரங்கள் கிடைக்கின்றன?", "NSIC ஆய்வு அறிக்கைகள் மற்றும் மின்-செய்திமடல்களை எங்கே பார்க்கலாம்?"] }
        ]
      },
      corporate: {
        description: "NSIC, தலைமை அலுவலக தொடர்பு விவரங்கள், கிளை அலுவலகங்கள் மற்றும் கொள்கைகள் பற்றி அறியவும்",
        pills: [
          { label: "அனைத்தும்", queries: ["NSIC என்றால் என்ன, அதன் நோக்கம் என்ன?", "NSIC தலைமை அலுவலக முகவரி மற்றும் தொலைபேசி எண் என்ன?", "இந்தியா முழுவதும் உள்ள NSIC கிளை அலுவலகங்களை எவ்வாறு கண்டறிவது?", "NSIC-ன் குறைதீர்ப்பு முறை என்ன?"] },
          { label: "தொடர்பு & அலுவலகங்கள்", queries: ["NSIC தலைமை அலுவலக முகவரி மற்றும் வேலை நேரம் என்ன?", "இந்தியா முழுவதும் உள்ள NSIC கிளை அலுவலகங்களை எவ்வாறு கண்டறிவது?", "NSIC-ல் உள்ள முக்கிய அதிகாரிகள் யார்?"] },
          { label: "நிறுவனம் & RTI", queries: ["NSIC-ல் RTI எவ்வாறு தாக்கல் செய்வது?", "NSIC-ன் தரக் கொள்கை மற்றும் CSR கொள்கை பற்றி கூறுங்கள்", "NSIC வருடாந்திர அறிக்கைகளை எங்கே பார்க்கலாம்?"] }
        ]
      }
    },
    ml: {
      schemes: {
        description: "NSIC MSME പദ്ധതികൾ, SPRS രജിസ്ട്രേഷൻ, ധനസഹായം, മാർക്കറ്റിംഗ് എന്നിവയെക്കുറിച്ച് ചോദിക്കുക",
        pills: [
          { label: "എല്ലാം", queries: ["സിംഗിൾ പോയിന്റ് രജിസ്ട്രേഷൻ സ്കീം (SPRS) എന്താണ്?", "റോ മെറ്റീരിയൽ അസിസ്റ്റൻസ് (RMA) പദ്ധതി എങ്ങനെ പ്രവർത്തിക്കുന്നു?", "MSME ഗ്ലോബൽ മാർട്ടും അതിന്റെ ഇ-മാർക്കറ്റിംഗ് സേവനങ്ങളും എന്താണ്?", "നാഷണൽ SC ആൻഡ് ST ഹബ് (NSSH) നെക്കുറിച്ച് പറയൂ", "MSME സാരഥി പദ്ധതി എന്താണ്?"] },
          { label: "SPRS", queries: ["സിംഗിൾ പോയിന്റ് രജിസ്ട്രേഷൻ സ്കീം (SPRS) എന്താണ്?", "സൂക്ഷ്മ-ചെറുകിട സംരംഭങ്ങൾക്ക് SPRS-ന്റെ ഗുണങ്ങൾ എന്തെല്ലാം?", "SPRS പുതിയ അല്ലെങ്കിൽ പുതുക്കൽ രജിസ്ട്രേഷന് ഓൺലൈനായി എങ്ങനെ അപേക്ഷിക്കാം?"] },
          { label: "ധനസഹായം & RMA", queries: ["ബാങ്ക് ഗ്യാരണ്ടിക്ക് എതിരെയുള്ള അസംസ്കൃത വസ്തു സഹായം എങ്ങനെ പ്രവർത്തിക്കുന്നു?", "ബാങ്ക് ഗ്യാരണ്ടിക്ക് എതിരെയുള്ള ബിൽ ഡിസ്കൗണ്ടിംഗ് പദ്ധതി എന്താണ്?", "ബാങ്ക് വഴിയുള്ള ക്രെഡിറ്റ് ഫെസിലിറ്റേഷനെക്കുറിച്ച് പറയൂ", "ഇൻപുട്ട് മെറ്റീരിയൽ സപ്പോർട്ട് സ്കീം (IMSS) എന്താണ്?", "മൊത്ത-ചില്ലറ വ്യാപാരികൾക്കുള്ള സഹായം (AWRT) എന്താണ്?"] },
          { label: "മാർക്കറ്റിംഗ് & ഡിജിറ്റൽ", queries: ["MSME ഗ്ലോബൽ മാർട്ട് വഴിയുള്ള ഇ-മാർക്കറ്റിംഗ് സേവനങ്ങൾ എന്താണ്?", "മാർക്കറ്റിംഗ് ഫെസിലിറ്റേഷൻ സ്കീം (MFS) എന്താണ്?", "NSIC-MSME അഗ്രിഗേഷൻ സേവനങ്ങളെക്കുറിച്ച് പറയൂ", "പ്രദർശനങ്ങളിൽ MSME-കളുടെ പങ്കാളിത്തത്തെ NSIC എങ്ങനെ പിന്തുണയ്ക്കുന്നു?", "NSIC നൽകുന്ന ICT ഡിജിറ്റൽ സേവനങ്ങൾ എന്താണ്?"] },
          { label: "SC/ST ഹബ് (NSSH)", queries: ["നാഷണൽ SC ആൻഡ് ST ഹബ് (NSSH) എന്താണ്?", "SC/ST സംരംഭകർക്ക് NSSH എന്ത് പിന്തുണ നൽകുന്നു?"] },
          { label: "അന്താരാഷ്ട്രം", queries: ["NSIC-യുടെ അന്താരാഷ്ട്ര സഹകരണ പ്രവർത്തനങ്ങൾ എന്തെല്ലാം?", "ആഗോള പ്രദർശനങ്ങളിൽ MSME-കളെ NSIC എങ്ങനെ സഹായിക്കുന്നു?"] }
        ]
      },
      training: {
        description: "നൈപുണ്യ വികസനം, NTSC കേന്ദ്രങ്ങൾ, ടെക്നോളജി ഇൻകുബേഷൻ, ടെസ്റ്റിംഗ് ലാബുകൾ എന്നിവ കാണുക",
        pills: [
          { label: "എല്ലാം", queries: ["NSIC ടെക്നിക്കൽ സർവീസസ് സെന്ററുകൾ (NTSC) എവിടെയാണ്?", "NTSC ഓഖ്‌ല, ന്യൂഡൽഹിയിൽ ഏതൊക്കെ പരിശീലന പരിപാടികളുണ്ട്?", "NSIC-യുടെ ടെക്നോളജി ഇൻകുബേഷൻ (PPP മോഡ്) പദ്ധതി എന്താണ്?", "എന്റർപ്രണർഷിപ്പ് ഓറിയന്റേഷൻ പ്രോഗ്രാം (EOP) എന്താണ്?", "NSIC മെറ്റീരിയൽ ടെസ്റ്റിംഗ് ലാബുകൾ എന്ത് സേവനങ്ങൾ നൽകുന്നു?"] },
          { label: "NTSC കേന്ദ്രങ്ങൾ", queries: ["NTSC ഓഖ്‌ല, ന്യൂഡൽഹിയെക്കുറിച്ച് പറയൂ", "NTSC ഹൈദരാബാദിൽ ഏതൊക്കെ കോഴ്സുകളുണ്ട്?", "NTSC ചെന്നൈയും NTSC ഹൗറയും കുറിച്ച് പറയൂ", "NTSC അലിഗഢിലും NTSC രാജ്‌കോട്ടിലും എന്ത് പരിശീലനം ലഭ്യമാണ്?", "NTSC നീംക, ഫരീദാബാദ്, NTSC രാജ്പുര എന്നിവയെക്കുറിച്ച് പറയൂ"] },
          { label: "ഇൻകുബേഷൻ & EOP", queries: ["PPP മോഡിൽ ടെക്നോളജി ഇൻകുബേഷൻ എങ്ങനെ പ്രവർത്തിക്കുന്നു?", "എന്റർപ്രണർഷിപ്പ് ഓറിയന്റേഷൻ പ്രോഗ്രാം (EOP) എന്താണ്?"] },
          { label: "ടെസ്റ്റിംഗ് ലാബുകൾ", queries: ["NSIC മെറ്റീരിയൽ ടെസ്റ്റിംഗ് ലാബുകൾക്ക് എന്ത് അംഗീകാരമുണ്ട്?", "ഏതൊക്കെ NTSC കേന്ദ്രങ്ങളിലാണ് മെറ്റീരിയൽ ടെസ്റ്റിംഗ് ലാബുകൾ ഉള്ളത്?"] }
        ]
      },
      tenders: {
        description: "നിലവിലെ ടെൻഡറുകൾ, പ്രോജക്റ്റ് പ്രൊഫൈലുകൾ, GST അവബോധം, MSME വിഭവങ്ങൾ എന്നിവ കണ്ടെത്തുക",
        pills: [
          { label: "എല്ലാം", queries: ["നിലവിലെ NSIC ടെൻഡറുകൾ എവിടെ കാണാം?", "NSIC-ൽ ഏതൊക്കെ പ്രോജക്റ്റ് പ്രൊഫൈലുകൾ ലഭ്യമാണ്?", "NSIC എന്ത് GST അവബോധ വിഭവങ്ങൾ നൽകുന്നു?", "NSIC അപേക്ഷാ ഫോമുകൾ എവിടെ നിന്ന് ഡൗൺലോഡ് ചെയ്യാം?"] },
          { label: "ടെൻഡറുകൾ", queries: ["നിലവിലെ NSIC ടെൻഡറുകൾ എവിടെ കാണാം?", "NSIC-യുടെ വാർഷിക സംഭരണ പദ്ധതി എന്താണ്?"] },
          { label: "പ്രോജക്റ്റ് പ്രൊഫൈലുകൾ", queries: ["NSIC-ൽ ഏതൊക്കെ പ്രോജക്റ്റ് പ്രൊഫൈലുകൾ ലഭ്യമാണ്?", "NSIC പഠന റിപ്പോർട്ടുകളും ഇ-ന്യൂസ്‌ലെറ്ററുകളും എവിടെ കാണാം?"] }
        ]
      },
      corporate: {
        description: "NSIC, ഹെഡ് ഓഫീസ് വിലാസം, ബ്രാഞ്ച് ഓഫീസുകൾ, നയങ്ങൾ എന്നിവയെക്കുറിച്ച് അറിയുക",
        pills: [
          { label: "എല്ലാം", queries: ["NSIC എന്താണ്, അതിന്റെ ദൗത്യം എന്താണ്?", "NSIC ഹെഡ് ഓഫീസ് വിലാസവും ഫോൺ നമ്പറും എന്താണ്?", "ഇന്ത്യയിലുടനീളമുള്ള NSIC ബ്രാഞ്ച് ഓഫീസുകൾ എങ്ങനെ കണ്ടെത്താം?", "NSIC-യുടെ പരാതി പരിഹാര സംവിധാനം എന്താണ്?"] },
          { label: "ബന്ധപ്പെടുക & ഓഫീസുകൾ", queries: ["NSIC ഹെഡ് ഓഫീസ് വിലാസവും പ്രവൃത്തി സമയവും എന്താണ്?", "ഇന്ത്യയിലുടനീളമുള്ള NSIC ബ്രാഞ്ച് ഓഫീസുകൾ എങ്ങനെ കണ്ടെത്താം?", "NSIC-യിലെ പ്രധാന ഉദ്യോഗസ്ഥർ ആരൊക്കെയാണ്?"] },
          { label: "കോർപ്പറേറ്റ് & RTI", queries: ["NSIC-ൽ RTI എങ്ങനെ ഫയൽ ചെയ്യാം?", "NSIC-യുടെ ഗുണനിലവാര നയവും CSR നയവും കുറിച്ച് പറയൂ", "NSIC വാർഷിക റിപ്പോർട്ടുകൾ എവിടെ കാണാം?"] }
        ]
      }
    },
    kn: {
      schemes: {
        description: "NSIC MSME ಯೋಜನೆಗಳು, SPRS ನೋಂದಣಿ, ಹಣಕಾಸು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ನೆರವಿನ ಬಗ್ಗೆ ಕೇಳಿ",
        pills: [
          { label: "ಎಲ್ಲಾ", queries: ["ಸಿಂಗಲ್ ಪಾಯಿಂಟ್ ನೋಂದಣಿ ಯೋಜನೆ (SPRS) ಎಂದರೇನು?", "ಕಚ್ಚಾ ವಸ್ತು ನೆರವು (RMA) ಯೋಜನೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?", "MSME ಗ್ಲೋಬಲ್ ಮಾರ್ಟ್ ಮತ್ತು ಅದರ ಇ-ಮಾರ್ಕೆಟಿಂಗ್ ಸೇವೆಗಳು ಯಾವುವು?", "ರಾಷ್ಟ್ರೀಯ SC ಮತ್ತು ST ಹಬ್ (NSSH) ಬಗ್ಗೆ ತಿಳಿಸಿ", "MSME ಸಾರಥಿ ಯೋಜನೆ ಎಂದರೇನು?"] },
          { label: "SPRS", queries: ["ಸಿಂಗಲ್ ಪಾಯಿಂಟ್ ನೋಂದಣಿ ಯೋಜನೆ (SPRS) ಎಂದರೇನು?", "ಸೂಕ್ಷ್ಮ ಮತ್ತು ಸಣ್ಣ ಉದ್ಯಮಗಳಿಗೆ SPRS ಪ್ರಯೋಜನಗಳೇನು?", "SPRS ಹೊಸ ಅಥವಾ ನವೀಕರಣ ನೋಂದಣಿಗೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?"] },
          { label: "ಹಣಕಾಸು & RMA", queries: ["ಬ್ಯಾಂಕ್ ಗ್ಯಾರಂಟಿ ವಿರುದ್ಧ ಕಚ್ಚಾ ವಸ್ತು ನೆರವು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?", "ಬ್ಯಾಂಕ್ ಗ್ಯಾರಂಟಿ ವಿರುದ್ಧ ಬಿಲ್ ಡಿಸ್ಕೌಂಟಿಂಗ್ ಯೋಜನೆ ಎಂದರೇನು?", "ಬ್ಯಾಂಕ್ ಮೂಲಕ ಕ್ರೆಡಿಟ್ ಸೌಲಭ್ಯದ ಬಗ್ಗೆ ತಿಳಿಸಿ", "ಇನ್‌ಪುಟ್ ಮೆಟೀರಿಯಲ್ ಸಪೋರ್ಟ್ ಸ್ಕೀಮ್ (IMSS) ಎಂದರೇನು?", "ಸಗಟು ಮತ್ತು ಚಿಲ್ಲರೆ ವ್ಯಾಪಾರಿಗಳಿಗೆ ನೆರವು (AWRT) ಎಂದರೇನು?"] },
          { label: "ಮಾರುಕಟ್ಟೆ & ಡಿಜಿಟಲ್", queries: ["MSME ಗ್ಲೋಬಲ್ ಮಾರ್ಟ್ ಮೂಲಕ ಇ-ಮಾರ್ಕೆಟಿಂಗ್ ಸೇವೆಗಳು ಯಾವುವು?", "ಮಾರ್ಕೆಟಿಂಗ್ ಫೆಸಿಲಿಟೇಶನ್ ಸ್ಕೀಮ್ (MFS) ಎಂದರೇನು?", "NSIC-MSME ಅಗ್ರಿಗೇಶನ್ ಸೇವೆಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ", "ಪ್ರದರ್ಶನಗಳಲ್ಲಿ MSME ಗಳ ಭಾಗವಹಿಸುವಿಕೆಯನ್ನು NSIC ಹೇಗೆ ಬೆಂಬಲಿಸುತ್ತದೆ?", "NSIC ನೀಡುವ ICT ಡಿಜಿಟಲ್ ಸೇವೆಗಳು ಯಾವುವು?"] },
          { label: "SC/ST ಹಬ್ (NSSH)", queries: ["ರಾಷ್ಟ್ರೀಯ SC ಮತ್ತು ST ಹಬ್ (NSSH) ಎಂದರೇನು?", "SC/ST ಉದ್ಯಮಿಗಳಿಗೆ NSSH ಯಾವ ಬೆಂಬಲ ನೀಡುತ್ತದೆ?"] },
          { label: "ಅಂತರರಾಷ್ಟ್ರೀಯ", queries: ["NSIC ಯ ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಹಕಾರ ಚಟುವಟಿಕೆಗಳು ಯಾವುವು?", "ಜಾಗತಿಕ ಪ್ರದರ್ಶನಗಳಲ್ಲಿ MSME ಗಳಿಗೆ NSIC ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ?"] }
        ]
      },
      training: {
        description: "ಕೌಶಲ್ಯ ಅಭಿವೃದ್ಧಿ, NTSC ಕೇಂದ್ರಗಳು, ತಂತ್ರಜ್ಞಾನ ಇಂಕ್ಯುಬೇಶನ್ ಮತ್ತು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯಗಳನ್ನು ನೋಡಿ",
        pills: [
          { label: "ಎಲ್ಲಾ", queries: ["NSIC ತಾಂತ್ರಿಕ ಸೇವಾ ಕೇಂದ್ರಗಳು (NTSC) ಎಲ್ಲಿವೆ?", "NTSC ಓಖ್ಲಾ, ನವದೆಹಲಿಯಲ್ಲಿ ಯಾವ ತರಬೇತಿ ಕಾರ್ಯಕ್ರಮಗಳಿವೆ?", "NSIC ಯ ತಂತ್ರಜ್ಞಾನ ಇಂಕ್ಯುಬೇಶನ್ (PPP ಮೋಡ್) ಕಾರ್ಯಕ್ರಮವೇನು?", "ಉದ್ಯಮಶೀಲತೆ ಓರಿಯಂಟೇಶನ್ ಕಾರ್ಯಕ್ರಮ (EOP) ಎಂದರೇನು?", "NSIC ಮೆಟೀರಿಯಲ್ ಟೆಸ್ಟಿಂಗ್ ಲ್ಯಾಬ್‌ಗಳು ಯಾವ ಸೇವೆಗಳನ್ನು ನೀಡುತ್ತವೆ?"] },
          { label: "NTSC ಕೇಂದ್ರಗಳು", queries: ["NTSC ಓಖ್ಲಾ, ನವದೆಹಲಿ ಬಗ್ಗೆ ತಿಳಿಸಿ", "NTSC ಹೈದರಾಬಾದ್‌ನಲ್ಲಿ ಯಾವ ಕೋರ್ಸ್‌ಗಳು ಲಭ್ಯವಿವೆ?", "NTSC ಚೆನ್ನೈ ಮತ್ತು NTSC ಹೌರಾ ಬಗ್ಗೆ ತಿಳಿಸಿ", "NTSC ಅಲಿಘಡ್ ಮತ್ತು NTSC ರಾಜ್‌ಕೋಟ್‌ನಲ್ಲಿ ಯಾವ ತರಬೇತಿ ಲಭ್ಯವಿದೆ?", "NTSC ನೀಮ್ಕಾ, ಫರಿದಾಬಾದ್ ಮತ್ತು NTSC ರಾಜ್‌ಪುರ ಬಗ್ಗೆ ತಿಳಿಸಿ"] },
          { label: "ಇಂಕ್ಯುಬೇಶನ್ & EOP", queries: ["PPP ಮೋಡ್‌ನಲ್ಲಿ ತಂತ್ರಜ್ಞಾನ ಇಂಕ್ಯುಬೇಶನ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?", "ಉದ್ಯಮಶೀಲತೆ ಓರಿಯಂಟೇಶನ್ ಕಾರ್ಯಕ್ರಮ (EOP) ಎಂದರೇನು?"] },
          { label: "ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯಗಳು", queries: ["NSIC ಮೆಟೀರಿಯಲ್ ಟೆಸ್ಟಿಂಗ್ ಲ್ಯಾಬ್‌ಗಳು ಯಾವ ಮಾನ್ಯತೆ ಹೊಂದಿವೆ?", "ಯಾವ NTSC ಕೇಂದ್ರಗಳಲ್ಲಿ ಮೆಟೀರಿಯಲ್ ಟೆಸ್ಟಿಂಗ್ ಲ್ಯಾಬ್‌ಗಳಿವೆ?"] }
        ]
      },
      tenders: {
        description: "ಪ್ರಸ್ತುತ ಟೆಂಡರ್‌ಗಳು, ಪ್ರಾಜೆಕ್ಟ್ ಪ್ರೊಫೈಲ್‌ಗಳು, GST ಜಾಗೃತಿ ಮತ್ತು MSME ಸಂಪನ್ಮೂಲಗಳನ್ನು ಹುಡುಕಿ",
        pills: [
          { label: "ಎಲ್ಲಾ", queries: ["ಪ್ರಸ್ತುತ NSIC ಟೆಂಡರ್‌ಗಳನ್ನು ನಾನು ಎಲ್ಲಿ ನೋಡಬಹುದು?", "NSIC ಯಲ್ಲಿ ಯಾವ ಪ್ರಾಜೆಕ್ಟ್ ಪ್ರೊಫೈಲ್‌ಗಳು ಲಭ್ಯವಿವೆ?", "NSIC ಯಾವ GST ಜಾಗೃತಿ ಸಂಪನ್ಮೂಲಗಳನ್ನು ನೀಡುತ್ತದೆ?", "NSIC ಅರ್ಜಿ ನಮೂನೆಗಳನ್ನು ನಾನು ಎಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು?"] },
          { label: "ಟೆಂಡರ್‌ಗಳು", queries: ["ಪ್ರಸ್ತುತ NSIC ಟೆಂಡರ್‌ಗಳನ್ನು ನಾನು ಎಲ್ಲಿ ನೋಡಬಹುದು?", "NSIC ಯ ವಾರ್ಷಿಕ ಖರೀದಿ ಯೋಜನೆ ಏನು?"] },
          { label: "ಪ್ರಾಜೆಕ್ಟ್ ಪ್ರೊಫೈಲ್‌ಗಳು", queries: ["NSIC ಯಲ್ಲಿ ಯಾವ ಪ್ರಾಜೆಕ್ಟ್ ಪ್ರೊಫೈಲ್‌ಗಳು ಲಭ್ಯವಿವೆ?", "NSIC ಅಧ್ಯಯನ ವರದಿಗಳು ಮತ್ತು ಇ-ನ್ಯೂಸ್‌ಲೆಟರ್‌ಗಳನ್ನು ಎಲ್ಲಿ ನೋಡಬಹುದು?"] }
        ]
      },
      corporate: {
        description: "NSIC, ಪ್ರಧಾನ ಕಚೇರಿ ಸಂಪರ್ಕ ವಿವರಗಳು, ಶಾಖಾ ಕಚೇರಿಗಳು ಮತ್ತು ನೀತಿಗಳ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ",
        pills: [
          { label: "ಎಲ್ಲಾ", queries: ["NSIC ಎಂದರೇನು ಮತ್ತು ಅದರ ಗುರಿ ಏನು?", "NSIC ಪ್ರಧಾನ ಕಚೇರಿಯ ವಿಳಾಸ ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆ ಏನು?", "ಭಾರತದಾದ್ಯಂತ NSIC ಶಾಖಾ ಕಚೇರಿಗಳನ್ನು ನಾನು ಹೇಗೆ ಹುಡುಕಬಹುದು?", "NSIC ಯ ಕುಂದುಕೊರತೆ ಪರಿಹಾರ ವ್ಯವಸ್ಥೆ ಏನು?"] },
          { label: "ಸಂಪರ್ಕ & ಕಚೇರಿಗಳು", queries: ["NSIC ಪ್ರಧಾನ ಕಚೇರಿಯ ವಿಳಾಸ ಮತ್ತು ಕೆಲಸದ ಸಮಯ ಏನು?", "ಭಾರತದಾದ್ಯಂತ NSIC ಶಾಖಾ ಕಚೇರಿಗಳನ್ನು ನಾನು ಹೇಗೆ ಹುಡುಕಬಹುದು?", "NSIC ಯಲ್ಲಿ ಪ್ರಮುಖ ಅಧಿಕಾರಿಗಳು ಯಾರು?"] },
          { label: "ಕಾರ್ಪೊರೇಟ್ & RTI", queries: ["NSIC ಯಲ್ಲಿ ನಾನು RTI ಅನ್ನು ಹೇಗೆ ಸಲ್ಲಿಸಬಹುದು?", "NSIC ಯ ಗುಣಮಟ್ಟ ನೀತಿ ಮತ್ತು CSR ನೀತಿಯ ಬಗ್ಗೆ ತಿಳಿಸಿ", "NSIC ವಾರ್ಷಿಕ ವರದಿಗಳನ್ನು ನಾನು ಎಲ್ಲಿ ನೋಡಬಹುದು?"] }
        ]
      }
    }
  };

  function getSavedLanguage() {
    try {
      var saved = window.localStorage.getItem(LANG_KEY);
      return UI_TEXT[saved] ? saved : "en";
    } catch (e) {
      return "en";
    }
  }

  function getSessionId() {
    try {
      var existing = window.localStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      var fresh = "sess_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
      window.localStorage.setItem(SESSION_KEY, fresh);
      return fresh;
    } catch (e) {
      return "sess_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
    }
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  // Scraped knowledge-base text carries HTML entities ("&ndash;", "&amp;");
  // show the real character instead of the entity code.
  var ENTITIES = { "&ndash;": "–", "&mdash;": "—", "&nbsp;": " ", "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lsquo;": "‘", "&rsquo;": "’", "&ldquo;": "“", "&rdquo;": "”" };

  function decodeEntities(str) {
    return String(str == null ? "" : str).replace(/&(?:ndash|mdash|nbsp|amp|quot|#39|lsquo|rsquo|ldquo|rdquo);/g, function (m) {
      return ENTITIES[m] || m;
    });
  }

  // Only allow http(s) URLs into href attributes. Without this, a
  // javascript: URL (or a value containing a stray quote) coming from
  // knowledge-base data could break out of the attribute or execute in the
  // page context.
  function safeHttpUrl(url, fallback) {
    try {
      var parsed = new URL(url, window.location.origin);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
    } catch (e) {}
    return fallback;
  }

  function renderInlineHtml(str) {
    var escaped = escapeHtml(decodeEntities(str));
    escaped = escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    // [label](url) links become anchors; park them so the bare-URL pass below
    // can't rewrite the href it just produced.
    var links = [];
    escaped = escaped.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (match, label, url) {
      links.push('<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + " ↗</a>");
      return "\u0000LINK" + (links.length - 1) + "\u0000";
    });
    escaped = escaped.replace(
      /(https?:\/\/[^\s<"]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1 ↗</a>'
    );
    escaped = escaped.replace(/\u0000LINK(\d+)\u0000/g, function (match, index) {
      return links[Number(index)] || "";
    });
    return keepFiguresTogether(escaped);
  }

  // Markdown-style pipe tables are rendered as real <table> markup: no charts,
  // and cell text stays at the chat's readable font size instead of shrinking.
  function isTableRow(line) {
    var t = (line || "").trim();
    if (!t || t.indexOf("|") === -1) return false;
    if (t.charAt(0) === "|") return true;
    return (t.match(/\|/g) || []).length >= 2;
  }

  function isSeparatorRow(line) {
    var t = (line || "").trim();
    if (t.indexOf("-") === -1) return false;
    return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(t);
  }

  function splitTableRow(line) {
    var t = (line || "").trim();
    if (t.charAt(0) === "|") t = t.slice(1);
    if (t.charAt(t.length - 1) === "|") t = t.slice(0, -1);
    return t.split("|").map(function (cell) {
      return cell.trim();
    });
  }

  function buildTableHtml(rows) {
    var clean = rows.filter(function (line) {
      return !isSeparatorRow(line);
    });
    if (!clean.length) return "";

    var headCells = splitTableRow(clean[0]);
    var html = '<div class="vv-table-wrap"><table class="vv-table' + (headCells.length > 3 ? ' vv-table-wide' : headCells.length === 2 ? ' vv-table-two' : '') + '"><thead><tr>';
    headCells.forEach(function (cell) {
      html += "<th>" + renderInlineHtml(cell) + "</th>";
    });
    html += "</tr></thead><tbody>";

    for (var i = 1; i < clean.length; i++) {
      var cells = splitTableRow(clean[i]);
      var isTotal = /^total\b/i.test(cells[0] || "");
      // Skip a "Total" row that has no figures in it.
      if (isTotal && !cells.slice(1).join("").trim()) continue;
      html += isTotal ? '<tr class="vv-table-total">' : "<tr>";
      for (var c = 0; c < headCells.length; c++) {
        html += "<td>" + renderInlineHtml(cells[c] || "") + "</td>";
      }
      html += "</tr>";
    }

    return html + "</tbody></table></div>";
  }

  function bulletLine(line) {
    return /^\s*[-*•]\s+(.*)$/.exec(line || "");
  }

  function numberedLine(line) {
    return /^\s*\d+[.)]\s+(.*)$/.exec(line || "");
  }

  function renderMessageHtml(text) {
    var lines = String(text || "").split("\n");
    var html = "";
    var buffer = [];

    function flushText() {
      if (!buffer.length) return;
      var joined = buffer.join("\n").trim();
      if (joined) html += renderInlineHtml(joined).replace(/\n/g, "<br>");
      buffer = [];
    }

    for (var i = 0; i < lines.length; i++) {
      if (isTableRow(lines[i])) {
        var rows = [];
        var j = i;
        while (j < lines.length && isTableRow(lines[j])) {
          rows.push(lines[j]);
          j++;
        }
        // A single stray line containing a pipe is prose, not a table.
        var dataRows = rows.filter(function (r) {
          return !isSeparatorRow(r);
        }).length;
        if (dataRows >= 2) {
          flushText();
          html += buildTableHtml(rows);
          i = j - 1;
          continue;
        }
      }

      // "- item" / "1. item" lines become real lists instead of plain lines.
      var listType = bulletLine(lines[i]) ? "ul" : numberedLine(lines[i]) ? "ol" : "";
      if (listType) {
        var items = [];
        var k = i;
        while (k < lines.length && (listType === "ul" ? bulletLine(lines[k]) : numberedLine(lines[k]))) {
          items.push("<li>" + renderInlineHtml((listType === "ul" ? bulletLine(lines[k]) : numberedLine(lines[k]))[1]) + "</li>");
          k++;
        }
        flushText();
        html += "<" + listType + ' class="vv-list">' + items.join("") + "</" + listType + ">";
        i = k - 1;
        continue;
      }

      buffer.push(lines[i]);
    }
    flushText();
    return html;
  }

  // Keep a fee range ("INR 1,50,000 – INR 2,75,000") on one line so a narrow
  // table column can't split a figure across rows.
  function keepFiguresTogether(html) {
    return html.replace(/(?:INR|Rs\.?)\s?[\d,]+\s?[–—-]\s?(?:INR\s?|Rs\.?\s?)?[\d,]+/g, function (match) {
      return match.replace(/ /g, "\u00a0");
    });
  }

  function injectStyles() {
    var style = document.createElement("style");
    style.textContent =
      "#vv-chat-root{position:fixed;bottom:20px;right:20px;z-index:2147483000;font-family:'Inter',Roboto,-apple-system,BlinkMacSystemFont,sans-serif}" +
      "#vv-chat-root *{box-sizing:border-box}" +
      "#vv-chat-bubble{position:relative;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#f59316,#0b532d);color:#fff;border:none;cursor:pointer;box-shadow:0 8px 22px rgba(11,83,45,0.32);display:flex;align-items:center;justify-content:center;transition:transform .2s ease,box-shadow .2s ease}" +
      "#vv-chat-bubble::before,#vv-chat-bubble::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(232,122,20,0.5);animation:vvRipple 2s cubic-bezier(0,0.2,0.8,1) infinite}" +
      "#vv-chat-bubble::after{animation-delay:1s}" +
      "@keyframes vvRipple{0%{transform:scale(1);opacity:0.6}100%{transform:scale(1.6);opacity:0}}" +
      "#vv-chat-bubble:hover{transform:scale(1.05)}" +
      "#vv-chat-bubble:hover::before,#vv-chat-bubble:hover::after,#vv-chat-bubble[aria-expanded=true]::before,#vv-chat-bubble[aria-expanded=true]::after{animation:none;opacity:0}" +
      "#vv-chat-bubble svg{width:26px;height:26px;z-index:1}" +
      "#vv-chat-badge{position:absolute;top:-4px;right:-4px;width:16px;height:16px;background:#e87a14;border:2px solid #fff;border-radius:50%}" +
      "#vv-chat-panel{display:none;flex-direction:column;position:fixed;bottom:88px;right:20px;width:480px;max-width:calc(100vw - 24px);height:min(640px,calc(100dvh - 104px));max-height:calc(100vh - 104px);background:#fff;border-radius:20px;box-shadow:0 16px 40px rgba(11,83,45,0.18);overflow:hidden;border:1px solid #e2e8f0;animation:vvSlideUp 0.35s cubic-bezier(0.16,1,0.3,1)}" +
      "@keyframes vvSlideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}" +
      "#vv-chat-panel.vv-open{display:flex}" +

      /* Header */
      "#vv-chat-header{background:linear-gradient(135deg,#0b532d 0%,#136f3a 100%);border-top:3px solid #f59316;color:#fff;padding:16px 18px;display:flex;flex-direction:column;gap:8px}" +
      ".vv-header-top{display:flex;justify-content:space-between;align-items:center}" +
      ".vv-brand{display:flex;align-items:center;gap:10px;cursor:pointer}" +
      ".vv-avatar{width:36px;height:36px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;border:1px solid #e2e8f0;box-shadow:0 2px 8px rgba(11,83,45,0.14)}" +
      ".vv-avatar svg{width:25px;height:25px;display:block}" +
      ".vv-avatar .vv-logo-img{width:100%;height:100%;object-fit:cover;object-position:center;display:block;border-radius:50%;transform:translate(-2.4px,-1.5px)}" +
      ".vv-brand-text h2{font-size:18px;font-weight:800;color:#fff;margin:0 0 2px}" +
      ".vv-brand-text p{font-size:12px;color:#d1fae5;margin:0}" +
      "#vv-header-actions{display:flex;align-items:center;gap:8px}" +
      "#vv-lang-select{background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.28);border-radius:8px;height:32px;padding:0 8px;font-size:12px;font-weight:600;font-family:inherit;cursor:pointer;outline:none}" +
      "#vv-lang-select:hover{background:rgba(255,255,255,0.22)}" +
      "#vv-lang-select option{background:#fff;color:#1e293b}" +
      ".vv-close-btn{background:rgba(255,255,255,0.12);color:#fff;border:none;width:32px;height:32px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s}" +
      ".vv-close-btn:hover{background:rgba(255,255,255,0.22)}" +
      ".vv-back-btn{background:rgba(255,255,255,0.12);color:#fff;border:none;width:32px;height:32px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s}" +
      ".vv-back-btn:hover{background:rgba(255,255,255,0.22)}" +

      /* Topic pills bar */
      ".vv-topic-bar{background:#fff;padding:12px 18px;border-bottom:1px solid #f1f5f9}" +
      ".vv-topic-pills{display:flex;flex-wrap:wrap;gap:7px}" +
      ".vv-topic-pill{background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;border-radius:10px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s;flex:0 0 auto}" +
      ".vv-topic-pill.active,.vv-topic-pill:hover{background:#e87a14;color:#fff;border-color:#e87a14}" +
      ".vv-topic-pill:focus-visible,.vv-prompt-item:focus-visible,.vv-tab-item:focus-visible,.vv-form-back:focus-visible,.vv-submit-btn:focus-visible{outline:3px solid rgba(232,122,20,.35);outline-offset:2px}" +

      /* Messages area */
      "#vv-chat-messages{flex:1;min-height:0;overflow-y:auto;padding:14px 18px;background:#f8fafc;display:flex;flex-direction:column;gap:12px}" +

      /* Welcome / hero screen */
      ".vv-welcome{background:#fff;border-radius:14px;padding:18px;margin:0 0 18px 0}" +
      ".vv-welcome-compact .vv-welcome-inner{display:block}" +
      ".vv-welcome-inner{display:block}" +
      ".vv-welcome-content{flex:1}" +
      ".vv-welcome h1{font-size:20px;font-weight:800;color:#1e293b;margin:0 0 7px}" +
      ".vv-welcome h1 .vv-accent{color:#e87a14}" +
      ".vv-welcome-sub{font-size:14px;color:#64748b;line-height:1.5;margin:0 0 16px}" +
      ".vv-quick-title{font-size:13px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.6px;margin:0 0 12px;display:flex;align-items:center;gap:6px}" +
      ".vv-quick-title svg{width:14px;height:14px;color:#e87a14}" +
      ".vv-tab-desc{font-size:13px;color:#5b6470;line-height:1.4;margin:0 0 10px}" +
      ".vv-subpill-row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}" +
      ".vv-subpill{border:1px solid #e3e6ea;background:#fff;color:#1e293b;border-radius:999px;padding:5px 12px;font-size:12.5px;cursor:pointer;transition:all .2s}" +
      ".vv-subpill:hover{border-color:#e87a14;color:#e87a14}" +
      ".vv-subpill.active{background:#e87a14;border-color:#e87a14;color:#fff}" +
      ".vv-prompts-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}" +
      ".vv-prompt-item{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;font-size:13px;color:#1e293b;display:grid;grid-template-columns:28px minmax(0,1fr) 18px;gap:8px;align-items:center;min-height:76px;cursor:pointer;transition:all .2s;text-align:left}" +
      ".vv-prompt-item:hover{border-color:#e87a14;background:#fffaf4;transform:translateY(-1px)}" +
      ".vv-prompt-item:active,.vv-topic-pill:active,.vv-tab-item:active,.vv-submit-btn:active{transform:translateY(1px)}" +
      ".vv-prompt-icon{width:28px;height:28px;border-radius:7px;background:#fff4e6;color:#e87a14;display:block;flex-shrink:0}" +
      ".vv-prompt-item>span{min-width:0;line-height:1.35}" +
      ".vv-prompt-arrow{width:18px;height:18px;background:#f1f5f9;border-radius:50%;color:#64748b;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s}" +
      ".vv-prompt-item:hover .vv-prompt-arrow{background:#e87a14;color:#fff}" +

      /* Normal Messages */
      ".vv-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.55;word-wrap:break-word}" +
      ".vv-msg-bot{background:#fff;color:#1e293b;border-bottom-left-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,0.03);border:1px solid #f1f5f9}" +
      ".vv-msg-user{background:#0b532d;color:#fff;margin-left:auto;border-bottom-right-radius:4px}" +
      ".vv-msg-typing{background:#ecf7f0;color:#0b532d;font-style:italic;display:flex;align-items:center;gap:6px}" +
      ".vv-msg-wide{max-width:100%;width:100%;padding:10px 9px}" +
      ".vv-list{margin:8px 0;padding-left:20px}" +
      ".vv-list li{margin:4px 0;padding-left:2px}" +

      /* Readable data tables inside replies */
      ".vv-table-wrap{width:100%;overflow-x:auto;margin:10px 0 4px;border:1px solid #e2e8f0;border-radius:12px;background:#fff}" +
      ".vv-table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45;min-width:300px;table-layout:fixed}" +
      ".vv-table-wide{min-width:580px}" +
      ".vv-table th{background:#eef2f7;color:#0f172a;font-weight:700;text-align:left;padding:9px 10px;border-bottom:2px solid #cbd5e1;font-size:13px}" +
      ".vv-table td{padding:9px 10px;color:#1e293b;border-bottom:1px solid #eef2f7;vertical-align:top;overflow-wrap:anywhere}" +
      ".vv-table th:first-child,.vv-table td:first-child{width:32%;min-width:110px}" +
      ".vv-table-two th:first-child,.vv-table-two td:first-child{width:52%}" +
      ".vv-table tbody tr:nth-child(even){background:#f8fafc}" +
      ".vv-table tbody tr:last-child td{border-bottom:none}" +
      ".vv-table tbody tr.vv-table-total{background:#f1f5f9;font-weight:700}" +
      ".vv-table tbody tr.vv-table-total td{border-top:2px solid #cbd5e1;color:#0f172a}" +
      ".vv-typing-dots{display:flex;gap:4px}.vv-dot{width:6px;height:6px;background:#e87a14;border-radius:50%;animation:vvBlink 1.4s infinite ease-in-out}.vv-dot:nth-child(2){animation-delay:.2s}.vv-dot:nth-child(3){animation-delay:.4s}" +
      "@keyframes vvBlink{0%,80%,100%{opacity:0.3}40%{opacity:1}}" +

      /* Cards & Widgets inside conversation */
      ".vv-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin:8px 0;box-shadow:0 4px 12px rgba(0,0,0,0.03)}" +
      ".vv-college-card{border:1px solid #eef1f5;border-radius:10px;box-shadow:none;padding:12px}" +
      ".vv-college-card{border-top:4px solid #e87a14}" +
      ".vv-card-title{font-weight:700;font-size:16.5px;color:#1e293b;margin:0 0 3px}" +
      ".vv-card-sub{font-size:13.5px;color:#64748b}" +
      ".vv-badges{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}" +
      ".vv-badge{background:#f1f5f9;color:#334155;font-size:12.5px;padding:4px 9px;border-radius:6px;font-weight:600}" +
      ".vv-badge-nirf{background:#fef3c7;color:#92400e}" +
      ".vv-badge-fee{background:#dcfce7;color:#166534}" +
      ".vv-badge-exam{background:#e0e7ff;color:#3730a3}" +
      ".vv-card-actions{display:flex;gap:6px;margin-top:10px}" +
      /* College card: rating, category grid, bullet previews */
      ".vv-rating{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0 6px;font-size:14px;color:#1e293b}" +
      ".vv-rating strong{font-size:16px}" +
      ".vv-rating-none{color:#64748b;font-size:13.5px}" +
      ".vv-rating-max,.vv-rating-count{color:#64748b;font-size:13px}" +
      ".vv-rating-stars{position:relative;display:inline-block;font-size:15px;line-height:1;letter-spacing:1px;color:#e2e8f0}" +
      ".vv-rating-stars>span{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:#f59e0b}" +
      ".vv-rating-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;margin:4px 0 10px;padding:10px;background:#f8fafc;border:1px solid #eef1f5;border-radius:8px}" +
      ".vv-rating-cell{display:grid;grid-template-columns:minmax(0,1fr) 46px 26px;align-items:center;gap:6px;font-size:12.5px;color:#334155}" +
      ".vv-rating-cell>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".vv-rating-cell b{text-align:right;font-weight:700;color:#1e293b}" +
      ".vv-rating-bar{height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden}" +
      ".vv-rating-bar>span{display:block;height:100%;background:#e87a14;border-radius:3px}" +
      ".vv-points{margin:10px 0 4px;font-size:14px;color:#334155;line-height:1.5}" +
      ".vv-points-title{font-weight:700;color:#1e293b;margin-bottom:2px}" +
      ".vv-points ul{margin:2px 0 4px;padding-left:18px}" +
      ".vv-points li{margin:3px 0}" +
      "#vv-chat-root .vv-see-more{color:#0b532d;font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}" +
      "#vv-chat-root .vv-see-more:hover{text-decoration:underline}" +
      ".vv-rating .vv-see-more{margin-left:auto}" +
      ".vv-btn-sm{flex:1;background:#0b532d;color:#fff;border:none;padding:9px 12px;border-radius:8px;font-size:13.5px;font-weight:600;cursor:pointer;text-align:center;text-decoration:none;display:inline-block;transition:background .2s}" +
      ".vv-btn-sm:hover{background:#084022}" +
      ".vv-btn-secondary{background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1}" +
      ".vv-btn-secondary:hover{background:#e2e8f0}" +

      /* Counselor callback form */
      "#vv-chat-root .vv-form-card{width:100%;max-width:100%;margin:8px 0;padding:16px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 4px 12px rgba(11,83,45,.08)}" +
      "#vv-chat-root .vv-form-title{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:0 0 8px;color:#1e293b;font-size:16px;line-height:1.35;font-weight:700}" +
      "#vv-chat-root .vv-form-back{flex:0 0 auto;padding:7px 10px;background:#fff;color:#0b532d;border:1px solid #cbd5e1;border-radius:8px;font-family:inherit;font-size:12px;line-height:1.2;font-weight:600;cursor:pointer;transition:background .2s,border-color .2s}" +
      "#vv-chat-root .vv-form-back:hover{background:#f1f5f9;border-color:#94a3b8}" +
      "#vv-chat-root .vv-form-description{margin:0 0 14px;color:#64748b;font-size:13px;line-height:1.5}" +
      "#vv-chat-root .vv-form-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}" +
      "#vv-chat-root .vv-field-group{min-width:0}" +
      "#vv-chat-root .vv-label{display:block;margin:0 0 6px;color:#334155;font-size:13px;line-height:1.35;font-weight:600}" +
      "#vv-chat-root .vv-input{display:block;width:100%;min-width:0;height:42px;padding:0 11px;background:#fff;color:#1e293b;border:1px solid #cbd5e1;border-radius:8px;font-family:inherit;font-size:14px;line-height:1.4;font-weight:400;outline:none;transition:border-color .2s,box-shadow .2s}" +
      "#vv-chat-root .vv-input::placeholder{color:#64748b;opacity:1}" +
      "#vv-chat-root .vv-input:focus{border-color:#e87a14;box-shadow:0 0 0 3px rgba(232,122,20,.14)}" +
      "#vv-chat-root .vv-submit-btn{width:100%;min-height:44px;margin-top:14px;padding:10px 16px;background:#e87a14;color:#fff;border:0;border-radius:9px;font-family:inherit;font-size:14px;line-height:1.2;font-weight:700;cursor:pointer;transition:background .2s,transform .15s}" +
      "#vv-chat-root .vv-submit-btn:hover{background:#cf680b}" +

      /* Footer input bar */
      "#vv-chat-footer{background:#fff;padding:12px 18px 14px;border-top:1px solid #f1f5f9}" +
      "#vv-chat-inputbar{display:flex;align-items:center;gap:6px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:5px 10px;transition:border-color .2s}" +
      "#vv-chat-inputbar:focus-within{border-color:#e87a14}" +
      "#vv-chat-input{flex:1;border:none;background:transparent;padding:7px 0;font-size:14px;outline:none;resize:none;max-height:72px;font-family:inherit;color:#1e293b}" +
      "#vv-chat-mic{background:transparent;color:#0b532d;border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:all .2s}" +
      "#vv-chat-mic:hover{background:#ecf7f0}" +
      "#vv-chat-mic.vv-listening{background:#e87a14;color:#fff;animation:vvPulseMic 1.2s infinite}" +
      "@keyframes vvPulseMic{0%{box-shadow:0 0 0 0 rgba(232,122,20,.5)}70%{box-shadow:0 0 0 8px rgba(232,122,20,0)}100%{box-shadow:0 0 0 0 rgba(232,122,20,0)}}" +
      ".vv-voice-btn{background:rgba(255,255,255,0.12);color:#fff;border:none;width:32px;height:32px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s}" +
      ".vv-voice-btn:hover{background:rgba(255,255,255,0.22)}" +
      ".vv-voice-btn.vv-muted{opacity:0.65}" +
      ".vv-msg-audio{display:inline-flex;align-items:center;gap:4px;margin-top:8px;padding:3px 9px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc;color:#0b532d;font-size:11.5px;font-weight:600;cursor:pointer;transition:all .2s}" +
      ".vv-msg-audio:hover{border-color:#e87a14;color:#e87a14;background:#fff4e6}" +
      "#vv-chat-send{background:#e87a14;color:#fff;border:none;border-radius:50%;width:34px;height:34px;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:all .2s}" +
      "#vv-chat-send:hover{background:#cf680b}" +
      "#vv-chat-send:disabled{opacity:.4;cursor:not-allowed}" +
      ".vv-disclaimer{font-size:11.5px;color:#94a3b8;text-align:center;margin-top:8px}" +
      "#vv-counselling-btn{width:100%;border:none;border-radius:9px;background:#e87a14;color:#fff;font-size:13.5px;font-weight:700;padding:9px 12px;cursor:pointer;margin-bottom:9px;transition:background .2s}" +
      "#vv-counselling-btn:hover{background:#cf680b}" +
      ".vv-block-title{font-size:12px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.5px;margin:12px 0 6px}" +
      ".vv-related{display:block}" +
      ".vv-related-link{display:block;font-size:13.5px;color:#0b532d;text-decoration:underline;margin:4px 0}" +
      ".vv-faq-block{display:block}" +
      ".vv-faq-item{display:block;width:100%;text-align:left;background:none;border:none;padding:4px 0;font-size:13.5px;color:#334155;cursor:pointer}" +
      ".vv-faq-item:hover{color:#e87a14}" +
      ".vv-interested{font-size:12.5px;color:#64748b;margin:12px 0 4px}" +
      /* Suggestion / follow-up pills */
      ".vv-interested-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}" +
      ".vv-tab-item{background:#fff;border:1px solid #e2e8f0;color:#0b532d;padding:8px 16px;border-radius:22px;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s ease;white-space:nowrap}" +
      ".vv-tab-item:hover{background:#e87a14;color:#fff;border-color:#e87a14;transform:translateY(-1px);box-shadow:0 4px 10px rgba(232,122,20,0.25)}" +

      "@media (max-width:480px){.vv-rating-grid{grid-template-columns:minmax(0,1fr)}#vv-chat-root{right:12px;bottom:12px}#vv-chat-panel{right:10px;left:10px;width:auto;bottom:72px;height:min(620px,calc(100dvh - 84px));max-height:calc(100vh - 84px);border-radius:18px}#vv-chat-bubble{width:48px;height:48px}#vv-chat-header{padding:13px 14px;gap:7px}.vv-topic-bar{padding:10px 12px}.vv-topic-pills{gap:6px}.vv-topic-pill{padding:6px 9px;font-size:12px}#vv-chat-messages{padding:12px}.vv-welcome{padding:16px}.vv-welcome-compact{padding:16px}.vv-prompts-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.vv-prompt-item{grid-template-columns:24px minmax(0,1fr) 18px;gap:6px;padding:8px;min-height:72px;font-size:12px}.vv-prompt-icon{width:24px;height:24px}.vv-prompt-arrow{width:18px;height:18px}#vv-chat-footer{padding:10px 12px 12px}#vv-chat-root .vv-form-card{padding:14px}#vv-chat-root .vv-form-fields{grid-template-columns:minmax(0,1fr);gap:10px}#vv-chat-root .vv-form-title{font-size:15px}}";
    document.head.appendChild(style);
  }

  function buildDom() {
    var root = document.createElement("div");
    root.id = "vv-chat-root";

    var bubbleIcon =
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>';
    var logoMark =
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<polygon points="32,8 54,28 10,28" fill="#e87a14"/>' +
      '<polygon points="32,26 54,46 10,46" fill="#0b532d"/>' +
      '<rect x="14" y="50" width="36" height="5" rx="2.5" fill="#f5b800"/>' +
      '</svg>';
    var closeIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"></path></svg>';
    var backIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>';
    var sendIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>';
    var micIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>';
    var voiceOnIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    var voiceOffIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

    root.innerHTML =
      '<button id="vv-chat-bubble" aria-label="Open NSIC Assistant" aria-expanded="false" aria-controls="vv-chat-panel">' +
      bubbleIcon +
      '<span id="vv-chat-badge"></span>' +
      '</button>' +
      '<section id="vv-chat-panel" role="dialog" aria-modal="true" aria-label="NSIC Assistant">' +
      '<header id="vv-chat-header">' +
      '<div class="vv-header-top">' +
      '<div class="vv-brand">' +
      '<div class="vv-avatar">' + logoMark + '</div>' +
      '<div class="vv-brand-text">' +
      '<h2>NSIC Assistant</h2>' +
      '<p>MSME Support & Schemes Guide</p>' +
      '</div></div>' +
      '<div id="vv-header-actions">' +
      '<select id="vv-lang-select" aria-label="Select language" title="Language">' +
      '<option value="en">English</option>' +
      '<option value="hi">हिन्दी</option>' +
      '<option value="te">తెలుగు</option>' +
      '<option value="ta">தமிழ்</option>' +
      '<option value="ml">മലയാളം</option>' +
      '<option value="kn">ಕನ್ನಡ</option>' +
      '</select>' +
      '<button class="vv-voice-btn" id="vv-voice-toggle" type="button" aria-label="Toggle voice" title="Voice">' + voiceOnIcon + '</button>' +
      '<button class="vv-back-btn" id="vv-chat-back" type="button" aria-label="Back to topics" title="Back to topics" style="display:none;">' + backIcon + '</button>' +
      '<button class="vv-close-btn" id="vv-chat-close" type="button" aria-label="Close chat" title="Close">' + closeIcon + '</button>' +
      '</div></div>' +
      '<div class="vv-topic-bar">' +
      '<div class="vv-topic-pills" id="vv-topic-pills">' +
      '<button class="vv-topic-pill active" data-index="0">Schemes</button>' +
      '<button class="vv-topic-pill" data-index="1">Training & NTSC</button>' +
      '<button class="vv-topic-pill" data-index="2">Tenders & Info</button>' +
      '<button class="vv-topic-pill" data-index="3">About & Offices</button>' +
      '</div>' +
      '</div>' +
      '</header>' +

      '<div id="vv-chat-messages"></div>' +

      '<div id="vv-chat-footer">' +
      '<button id="vv-counselling-btn" type="button">Request NSIC Callback</button>' +
      '<div id="vv-chat-inputbar">' +
      '<textarea id="vv-chat-input" rows="1" placeholder="Ask your query about NSIC schemes or services..."></textarea>' +
      '<button id="vv-chat-mic" type="button" aria-label="Voice input" title="Speak your question">' + micIcon + '</button>' +
      '<button id="vv-chat-send" aria-label="Send">' + sendIcon + '</button>' +
      '</div>' +
      '<div class="vv-disclaimer">NSIC Assistant is experimental & accuracy might vary</div>' +
      '</div></section>';

    document.body.appendChild(root);

    // If the real logo file exists (widget/logo.png), use it in the header
    // avatar; otherwise keep the inline SVG mark.
    var avatar = root.querySelector(".vv-avatar");
    if (avatar) {
      var probe = new Image();
      probe.onload = function () {
        var svg = avatar.querySelector("svg");
        if (svg) {
          probe.className = "vv-logo-img";
          probe.alt = "NSIC";
          avatar.classList.add("vv-avatar-logo");
          svg.parentNode.replaceChild(probe, svg);
        }
      };
      probe.src = "/widget/logo.png";
    }

    return root;
  }

  function init() {
    injectStyles();
    var root = buildDom();
    var bubble = root.querySelector("#vv-chat-bubble");
    var panel = root.querySelector("#vv-chat-panel");
    var closeBtn = root.querySelector("#vv-chat-close");
    var backBtn = root.querySelector("#vv-chat-back");
    var messagesEl = root.querySelector("#vv-chat-messages");
    var topicPillsEl = root.querySelector("#vv-topic-pills");
    var counsellingBtn = root.querySelector("#vv-counselling-btn");
    counsellingBtn.addEventListener("click", function () {
      sendMessage(getUi().callbackQuery, "I want to request a callback from an NSIC representative");
    });
    var input = root.querySelector("#vv-chat-input");
    var sendBtn = root.querySelector("#vv-chat-send");
    var sessionId = getSessionId();
    var currentLang = getSavedLanguage();
    var langSelect = root.querySelector("#vv-lang-select");
    var voiceBtn = root.querySelector("#vv-voice-toggle");
    var micBtn = root.querySelector("#vv-chat-mic");
    var titleEl = root.querySelector(".vv-brand-text h2");
    var subtitleEl = root.querySelector(".vv-brand-text p");
    var disclaimerEl = root.querySelector(".vv-disclaimer");
    var sending = false;
    var opened = false;
    var chatStarted = false;
    var currentTopicKey = "schemes";
    var voiceEnabled = (function () {
      try { return window.localStorage.getItem(VOICE_KEY) !== "off"; } catch (e) { return true; }
    })();
    var greetedSession = false;

    function getUi() {
      return UI_TEXT[currentLang] || UI_TEXT.en;
    }

    function cleanSpeechText(raw) {
      return String(raw || "")
        .replace(/https?:\/\/[^\s]+/g, "")
        .replace(/\|/g, ", ")
        .replace(/[-]{2,}/g, " ")
        .replace(/[*_`#]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    var currentAudio = null;
    var currentAudioUrl = null;
    var speakSeq = 0;

    function isAudioPlaying() {
      return Boolean((currentAudio && !currentAudio.paused) || (window.speechSynthesis && window.speechSynthesis.speaking));
    }

    function stopSpeaking() {
      speakSeq++;
      try {
        if (currentAudio) {
          currentAudio.pause();
          currentAudio.currentTime = 0;
          currentAudio = null;
        }
        if (currentAudioUrl) {
          URL.revokeObjectURL(currentAudioUrl);
          currentAudioUrl = null;
        }
      } catch (e) {}
      try {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (e) {}
    }

    var cachedVoices = [];
    function refreshVoices() {
      try {
        if (window.speechSynthesis) {
          var list = window.speechSynthesis.getVoices() || [];
          if (list.length) cachedVoices = list;
        }
      } catch (e) {}
    }
    refreshVoices();
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      } else if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    } catch (e) {}

    function scoreVoice(v, locale, prefix) {
      var name = String(v.name || "").toLowerCase();
      var lang = String(v.lang || "").toLowerCase();
      if (lang.indexOf(prefix) !== 0) return -1;

      var score = 10;
      if (lang === locale.toLowerCase()) score += 40;
      if (/natural|neural/.test(name)) score += 120;
      if (/online/.test(name)) score += 40;
      if (/google/.test(name)) score += 90;
      if (/wavenet|enhanced|premium|studio/.test(name)) score += 80;
      if (!v.localService) score += 25;
      if (/neerja|swara|shruti|pallavi|sobhana|sapna|aditi|raveena|aria|jenny|sonia/.test(name)) score += 30;
      if (/prabhat|madhur|mohan|valluvar|midhun|gagan/.test(name)) score += 20;
      if (/ravi|heera|david|zira|mark|espeak/.test(name)) score -= 30;
      return score;
    }

    function pickVoiceForLang(locale) {
      try {
        if (!cachedVoices.length) refreshVoices();
        var voices = cachedVoices;
        if (!voices.length) return null;
        var prefix = locale.split("-")[0].toLowerCase();
        var best = null;
        var bestScore = -1;
        for (var i = 0; i < voices.length; i++) {
          var s = scoreVoice(voices[i], locale, prefix);
          if (s > bestScore) {
            bestScore = s;
            best = voices[i];
          }
        }
        return best;
      } catch (e) {
        return null;
      }
    }

    async function speakText(raw, langOverride) {
      var text = cleanSpeechText(raw);
      if (!text) return;
      stopSpeaking();
      var mySeq = speakSeq;
      var langCode = langOverride || currentLang;

      try {
        var res = await fetch(API_BASE + "/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text.slice(0, 1200), language: langCode })
        });
        if (mySeq !== speakSeq) return;
        if (res.ok) {
          var blob = await res.blob();
          if (mySeq !== speakSeq) return;
          var url = URL.createObjectURL(blob);
          currentAudioUrl = url;
          var audio = new Audio(url);
          currentAudio = audio;
          audio.onended = function () {
            if (currentAudio === audio) {
              currentAudio = null;
              if (currentAudioUrl === url) {
                URL.revokeObjectURL(url);
                currentAudioUrl = null;
              }
            }
          };
          await audio.play();
          return;
        }
      } catch (e) {}

      if (mySeq !== speakSeq) return;
      try {
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
        var locale = VOICE_LOCALES[langCode] || "en-IN";
        var utter = new window.SpeechSynthesisUtterance(text);
        utter.lang = locale;
        utter.rate = 0.96;
        utter.pitch = 1.02;
        var voice = pickVoiceForLang(locale);
        if (voice) utter.voice = voice;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }

    function speakGreeting() {
      if (!voiceEnabled) return;
      speakText(getUi().voiceGreeting, currentLang);
    }

    function updateVoiceButton() {
      if (!voiceBtn) return;
      var ui = getUi();
      voiceBtn.classList.toggle("vv-muted", !voiceEnabled);
      voiceBtn.innerHTML = voiceEnabled
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
      voiceBtn.title = voiceEnabled ? ui.voiceOn : ui.voiceOff;
      voiceBtn.setAttribute("aria-label", voiceBtn.title);
    }

    if (voiceBtn) {
      voiceBtn.addEventListener("click", function () {
        voiceEnabled = !voiceEnabled;
        try { window.localStorage.setItem(VOICE_KEY, voiceEnabled ? "on" : "off"); } catch (e) {}
        updateVoiceButton();
        if (!voiceEnabled) {
          stopSpeaking();
        } else {
          speakGreeting();
        }
      });
    }

    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtn && !SpeechRecognition) {
      micBtn.style.display = "none";
    } else if (micBtn && SpeechRecognition) {
      var activeRecognition = null;
      micBtn.addEventListener("click", function () {
        if (activeRecognition) {
          try { activeRecognition.stop(); } catch (e) {}
          return;
        }
        stopSpeaking();
        var rec = new SpeechRecognition();
        activeRecognition = rec;
        rec.lang = VOICE_LOCALES[currentLang] || "en-IN";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        micBtn.classList.add("vv-listening");
        rec.onresult = function (event) {
          var transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : "";
          if (transcript && transcript.trim()) {
            sendMessage(transcript.trim());
          }
        };
        rec.onerror = function () {
          micBtn.classList.remove("vv-listening");
          activeRecognition = null;
        };
        rec.onend = function () {
          micBtn.classList.remove("vv-listening");
          activeRecognition = null;
        };
        try { rec.start(); } catch (e) {
          micBtn.classList.remove("vv-listening");
          activeRecognition = null;
        }
      });
    }

    function applyLanguageUi() {
      var ui = getUi();
      if (langSelect) langSelect.value = currentLang;
      if (titleEl) titleEl.textContent = ui.title;
      if (subtitleEl) subtitleEl.textContent = ui.subtitle;
      if (counsellingBtn) counsellingBtn.textContent = ui.callbackBtn;
      if (input) input.placeholder = ui.placeholder;
      if (disclaimerEl) disclaimerEl.textContent = ui.disclaimer;
      if (micBtn) {
        micBtn.title = ui.micTitle;
        micBtn.setAttribute("aria-label", ui.micTitle);
      }
      if (backBtn) {
        backBtn.title = ui.homeLabel;
        backBtn.setAttribute("aria-label", ui.homeLabel);
      }
      updateVoiceButton();
      var pills = topicPillsEl.querySelectorAll(".vv-topic-pill");
      for (var i = 0; i < pills.length; i++) {
        if (ui.tabs[i]) pills[i].textContent = ui.tabs[i];
      }
    }

    if (langSelect) {
      langSelect.value = currentLang;
      langSelect.addEventListener("change", function () {
        currentLang = UI_TEXT[langSelect.value] ? langSelect.value : "en";
        try { window.localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
        applyLanguageUi();
        if (!chatStarted) {
          renderWelcomeScreen(currentTopicKey);
        }
        speakGreeting();
      });
    }
    applyLanguageUi();

    function attachAudioButton(el, rawText) {
      if (!el) return;
      var existing = el.querySelector(".vv-msg-audio");
      if (existing) existing.remove();
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vv-msg-audio";
      btn.textContent = "\uD83D\uDD0A " + getUi().listenLabel;
      btn.addEventListener("click", function () {
        if (isAudioPlaying()) {
          stopSpeaking();
        } else {
          speakText(rawText, currentLang);
        }
      });
      el.appendChild(btn);
    }

    function appendMessage(text, sender) {
      var el = document.createElement("div");
      el.className = "vv-msg " + (sender === "user" ? "vv-msg-user" : "vv-msg-bot");
      el.innerHTML = renderMessageHtml(text);
      if (el.querySelector(".vv-table-wrap")) el.classList.add("vv-msg-wide");
      if (sender === "bot") attachAudioButton(el, text);
      messagesEl.appendChild(el);
      return el;
    }

    function showMessageAtTop(message) {
      if (!message) return;
      var messagesTop = messagesEl.getBoundingClientRect().top;
      var messageTop = message.getBoundingClientRect().top;
      messagesEl.scrollTo({
        top: messagesEl.scrollTop + messageTop - messagesTop - 14,
        behavior: "smooth"
      });
    }

    function showTyping() {
      var el = document.createElement("div");
      el.className = "vv-msg vv-msg-bot vv-msg-typing";
      el.id = "vv-chat-typing";
      el.innerHTML = '<span>' + escapeHtml(getUi().thinking) + '</span><div class="vv-typing-dots"><div class="vv-dot"></div><div class="vv-dot"></div><div class="vv-dot"></div></div>';
      messagesEl.appendChild(el);
    }

    function hideTyping() {
      var el = document.getElementById("vv-chat-typing");
      if (el) el.remove();
    }

    function resizeInput() {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 80) + "px";
    }

    var RATING_CATEGORIES = [
      ["infrastructure", "Infrastructure"],
      ["placements", "Placements"],
      ["faculty", "Faculty"],
      ["campus", "Campus life"],
      ["exposure", "Industry exposure"],
      ["affordability", "Affordability"]
    ];

    function seeMoreLink(url, label) {
      var safe = safeHttpUrl(url, "");
      return safe
        ? '<a class="vv-see-more" href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(label || "See more") + ' ↗</a>'
        : "";
    }

    // "★ 4.3 / 5 · 7 reviews" plus a 2-column grid of the category ratings.
    function renderRatingBlock(rating, reviewsUrl) {
      if (!rating || rating.value == null) return "";
      // vidyavision.com seeds new colleges with one 4/5 review: not a real rating yet.
      if (rating.placeholder) {
        return '<div class="vv-rating vv-rating-none"><span>No student ratings yet</span>' + seeMoreLink(reviewsUrl, "Write a review") + '</div>';
      }
      var value = Number(rating.value);
      var count = rating.count != null ? Number(rating.count) : null;
      var recommends = rating.recommends != null ? Number(rating.recommends) : null;
      var html = '<div class="vv-rating">' +
        '<span class="vv-rating-stars" aria-hidden="true">★★★★★<span style="width:' + Math.max(0, Math.min(100, value / 5 * 100)) + '%">★★★★★</span></span>' +
        '<strong>' + value.toFixed(1) + '</strong><span class="vv-rating-max">/ 5</span>' +
        (count != null ? '<span class="vv-rating-count">· ' + count + ' review' + (count === 1 ? '' : 's') + '</span>' : '') +
        (recommends != null && count ? '<span class="vv-rating-count">· ' + Math.round(recommends / count * 100) + '% recommend</span>' : '') +
        seeMoreLink(reviewsUrl, "See reviews") +
        '</div>';
      var cats = rating.categories || {};
      var cells = "";
      RATING_CATEGORIES.forEach(function (c) {
        var v = cats[c[0]];
        if (v == null) return;
        cells += '<div class="vv-rating-cell"><span>' + escapeHtml(c[1]) + '</span>' +
          '<span class="vv-rating-bar"><span style="width:' + Math.max(0, Math.min(100, Number(v) / 5 * 100)) + '%"></span></span>' +
          '<b>' + Number(v).toFixed(1) + '</b></div>';
      });
      return html + (cells ? '<div class="vv-rating-grid">' + cells + '</div>' : '');
    }

    // Up to 3 bullet points, then "See more ↗" to that section on vidyavision.com.
    function renderPointsBlock(title, points, fallbackText, url) {
      var list = Array.isArray(points) ? points.filter(Boolean).slice(0, 3) : [];
      if (!list.length && fallbackText) {
        // Older server: no points sent, show a short excerpt instead of the whole text.
        var excerpt = decodeEntities(String(fallbackText)).slice(0, 200);
        list = [excerpt + (String(fallbackText).length > 200 ? "…" : "")];
      }
      if (!list.length) return "";
      return '<div class="vv-points"><div class="vv-points-title">' + escapeHtml(title) + '</div><ul>' +
        list.map(function (p) { return '<li>' + escapeHtml(decodeEntities(p)) + '</li>'; }).join("") +
        '</ul>' + seeMoreLink(url, "See more") + '</div>';
    }

    function renderCollegeCard(cardData) {
      var links = cardData.links || {};
      var card = document.createElement("div");
      card.className = "vv-card vv-college-card";
      card.innerHTML =
        '<div class="vv-card-header">' +
        '<div><h4 class="vv-card-title">' + escapeHtml(cardData.name) + '</h4>' +
        '<span class="vv-card-sub">' + escapeHtml(cardData.location || "India") + '</span></div>' +
        '</div>' +
        '<div class="vv-badges">' +
        (cardData.naacGrade ? '<span class="vv-badge vv-badge-nirf">NAAC ' + escapeHtml(cardData.naacGrade) + '</span>' : '') +
        (cardData.type ? '<span class="vv-badge">' + escapeHtml(cardData.type) + '</span>' : '') +
        (cardData.established ? '<span class="vv-badge">Est. ' + escapeHtml(String(cardData.established)) + '</span>' : '') +
        (cardData.coEdStatus ? '<span class="vv-badge">' + escapeHtml(cardData.coEdStatus) + '</span>' : '') +
        (cardData.minorityStatus ? '<span class="vv-badge">' + escapeHtml(cardData.minorityStatus) + '</span>' : '') +
        (cardData.recognition && cardData.recognition.length ? '<span class="vv-badge">' + escapeHtml(cardData.recognition.join(", ")) + '</span>' : '') +
        (cardData.courses && cardData.courses.length ? '<span class="vv-badge vv-badge-exam">' + escapeHtml(cardData.courses.join(", ")) + '</span>' : '') +
        '</div>' +
        renderRatingBlock(cardData.rating, links.reviews) +
        renderPointsBlock("Scholarships", cardData.scholarshipsPoints, cardData.scholarships, links.scholarships) +
        renderPointsBlock("Placements", cardData.placementsPoints, cardData.placements, links.placements) +
        '<div class="vv-card-actions">' +
        '<a class="vv-btn-sm" href="' + escapeHtml(safeHttpUrl(cardData.applyUrl, "https://www.vidyavision.com")) + '" target="_blank" rel="noopener">View Details ↗</a>' +
        '<button class="vv-btn-sm vv-btn-secondary vv-predict-trigger">Check Cutoffs</button>' +
        '<button class="vv-btn-sm vv-btn-secondary vv-compare-trigger">Compare</button>' +
        '<button class="vv-btn-sm vv-btn-secondary vv-counsel-trigger">Free Counselling</button>' +
        '</div>';

      card.querySelector(".vv-predict-trigger").addEventListener("click", function () {
        sendMessage("What are the cutoff rank and admission details for " + cardData.name + "?");
      });
      card.querySelector(".vv-compare-trigger").addEventListener("click", function () {
        sendMessage("Compare " + cardData.name + " with another college");
      });
      card.querySelector(".vv-counsel-trigger").addEventListener("click", function () {
        sendMessage("I want free counselling for admission to " + cardData.name);
      });

      messagesEl.appendChild(card);
    }

    function renderExamAlertCard(cardData) {
      cardData = cardData || {};
      var card = document.createElement("div");
      card.className = "vv-card";
      card.innerHTML =
        '<h4 class="vv-card-title">' + escapeHtml(cardData.title || "Exam Alert") + '</h4>' +
        '<p class="vv-card-sub">' + escapeHtml(cardData.summary || cardData.date || "") + '</p>' +
        (cardData.url
          ? '<div class="vv-card-actions"><a class="vv-btn-sm" href="' + escapeHtml(safeHttpUrl(cardData.url, "https://www.vidyavision.com")) + '" target="_blank" rel="noopener">View Details ↗</a></div>'
          : "");
      messagesEl.appendChild(card);
    }

    function renderSuggestions(suggestions) {
      var sugWrap = document.createElement("div");
      sugWrap.className = "vv-interested-pills";
      sugWrap.style.marginTop = "8px";
      suggestions.forEach(function (s) {
        var btn = document.createElement("button");
        btn.className = "vv-tab-item";
        btn.textContent = s;
        btn.addEventListener("click", function () { sendMessage(s); });
        sugWrap.appendChild(btn);
      });
      messagesEl.appendChild(sugWrap);
    }

    function renderCompare(payload) {
      var colleges = (payload && payload.colleges) || [];
      var fields = (payload && payload.fields) || [];
      var card = document.createElement("div");
      card.className = "vv-card vv-college-card";
      if (colleges.length < 2) {
        card.innerHTML = '<h4 class="vv-card-title">Compare</h4><p class="vv-card-sub">Name two VidyaVision colleges to compare.</p>';
        messagesEl.appendChild(card);
        return;
      }
      var html = '<h4 class="vv-card-title">' + escapeHtml(colleges[0].name) + ' vs ' + escapeHtml(colleges[1].name) + '</h4><div style="overflow-x:auto"><table style="width:100%;font-size:14px;border-collapse:collapse"><tr><th align="left"></th><th align="left">' + escapeHtml(colleges[0].name) + '</th><th align="left">' + escapeHtml(colleges[1].name) + '</th></tr>';
      fields.forEach(function (f) {
        html += '<tr><td>' + escapeHtml(f.label) + '</td><td>' + escapeHtml(String(colleges[0][f.key] || "—")) + '</td><td>' + escapeHtml(String(colleges[1][f.key] || "—")) + '</td></tr>';
      });
      html += '<tr><td>Fees</td><td colspan="2"><span class="vv-card-sub">Not in VidyaVision data — see profiles below</span></td></tr>';
      html += '<tr><td>Profile</td><td><a class="vv-btn-sm" href="' + escapeHtml(safeHttpUrl(colleges[0].applyUrl, "https://www.vidyavision.com")) + '" target="_blank" rel="noopener">View ↗</a></td><td><a class="vv-btn-sm" href="' + escapeHtml(safeHttpUrl(colleges[1].applyUrl, "https://www.vidyavision.com")) + '" target="_blank" rel="noopener">View ↗</a></td></tr>';
      card.innerHTML = html + '</table></div>';
      messagesEl.appendChild(card);
    }

    function renderTopColleges(payload) {
      var colleges = (payload && payload.colleges) || [];
      var card = document.createElement("div");
      card.className = "vv-card";
      var html = '<h4 class="vv-card-title">' + escapeHtml(payload && payload.title || "Colleges to explore") + (payload && payload.course ? ' for ' + escapeHtml(payload.course) : '') + (payload && payload.location ? ' near ' + escapeHtml(payload.location) : '') + '</h4><p class="vv-card-sub">' + (payload && payload.title === "Similar colleges" ? "Other colleges offering this course." : "Explore list from VidyaVision, not a ranking.") + '</p>';
      colleges.forEach(function (c) {
        var badges = [];
        if (c.type) badges.push(escapeHtml(c.type));
        if (c.established) badges.push("Est. " + escapeHtml(String(c.established)));
        if (c.coEdStatus) badges.push(escapeHtml(c.coEdStatus));
        if (c.minorityStatus) badges.push(escapeHtml(c.minorityStatus));
        if (c.recognition && c.recognition.length) badges.push(escapeHtml(c.recognition.join(", ")));
        html += '<div style="padding:10px 0;border-top:1px solid #f1f5f9"><strong style="font-size:15px">' + escapeHtml(c.name) + '</strong><br><span class="vv-card-sub">' + escapeHtml(c.location || "") + (badges.length ? " · " + badges.join(" · ") : "") + '</span>' +
          (c.specializations && c.specializations.length ? '<br><span class="vv-card-sub">Branches: ' + escapeHtml(c.specializations.join(", ")) + '</span>' : '') +
          (c.courses && c.courses.length ? '<br><span class="vv-card-sub">Courses: ' + escapeHtml(c.courses.slice(0, 6).join(", ")) + (c.courses.length > 6 ? " +"+ (c.courses.length - 6) + " more" : "") + '</span>' : '') +
          (c.fees ? '<br><span class="vv-card-sub" style="color:#166534"><strong>Fees:</strong> ' + escapeHtml(decodeEntities(c.fees.slice(0, 200))) + (c.fees.length > 200 ? "…" : "") + '</span>' : '') +
          '<br><a class="vv-btn-sm" style="margin-top:8px" href="' + escapeHtml(safeHttpUrl(c.applyUrl, "https://www.vidyavision.com")) + '" target="_blank" rel="noopener">View Details ↗</a></div>';
      });
      card.innerHTML = html;
      messagesEl.appendChild(card);
    }

    function renderLeadFormCard(titleText) {
      var existingForm = messagesEl.querySelector(".vv-form-card");
      if (existingForm) {
        return;
      }

      var ui = getUi();
      var card = document.createElement("div");
      card.className = "vv-form-card";
      card.innerHTML =
        '<div class="vv-form-title"><span>' + escapeHtml(ui.formTitle) + '</span><button class="vv-form-back" type="button">' + escapeHtml(ui.formBack) + '</button></div>' +
        '<p class="vv-form-description">' + escapeHtml(ui.formDesc) + '</p>' +
        '<div class="vv-form-fields">' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-name">' + escapeHtml(ui.formName) + '</label><input type="text" class="vv-input" id="vv-lead-name" name="name" autocomplete="name" placeholder="' + escapeHtml(ui.formNamePh) + '" required></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-phone">' + escapeHtml(ui.formPhone) + '</label><input type="tel" class="vv-input" id="vv-lead-phone" name="phone" autocomplete="tel" placeholder="' + escapeHtml(ui.formPhonePh) + '" required></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-email">' + escapeHtml(ui.formEmail) + '</label><input type="email" class="vv-input" id="vv-lead-email" name="email" autocomplete="email" placeholder="' + escapeHtml(ui.formEmailPh) + '"></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-interest">' + escapeHtml(ui.formInterest) + '</label><input type="text" class="vv-input" id="vv-lead-interest" name="interest" placeholder="' + escapeHtml(ui.formInterestPh) + '"></div>' +
        '</div>' +
        '<button class="vv-submit-btn" id="vv-lead-submit" type="button">' + escapeHtml(ui.formSubmit) + '</button>';

      card.querySelector(".vv-form-back").addEventListener("click", function (event) {
        event.stopPropagation();
        card.remove();
        if (!messagesEl.children.length) {
          renderWelcomeScreen();
        } else {
          input.focus();
        }
      });

      card.querySelector("#vv-lead-submit").addEventListener("click", function () {
        var name = card.querySelector("#vv-lead-name").value.trim();
        var phone = card.querySelector("#vv-lead-phone").value.trim();
        var email = card.querySelector("#vv-lead-email").value.trim();
        var interest = card.querySelector("#vv-lead-interest").value.trim();

        if (!name || !phone) {
          alert(ui.formAlert);
          return;
        }
        var msg = "My name is " + name + ", phone: " + phone + (email ? ", email: " + email : "") + ". I am interested in: " + (interest || "General NSIC enquiry") + ". Please have an NSIC representative contact me.";
        sendMessage(msg);
      });

      messagesEl.appendChild(card);
      showMessageAtTop(card);
    }

    var TAB_KEYS = ["schemes", "training", "tenders", "corporate"];

    var TAB_ICONS = {
      schemes: '<svg class="vv-prompt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0-2-2V7a2 2 0 0 0-2-2h-2"></path><rect x="9" y="3" width="6" height="4" rx="1"></rect><path d="M9 12h6M9 16h6"></path></svg>',
      training: '<svg class="vv-prompt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h2M13 10h2M9 14h2M13 14h2M9 18h2M13 18h2"></path></svg>',
      tenders: '<svg class="vv-prompt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0-2-2V7a2 2 0 0 0-2-2h-2"></path><rect x="9" y="3" width="6" height="4" rx="1"></rect><path d="M9 12h6M9 16h6"></path></svg>',
      corporate: '<svg class="vv-prompt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h2M13 10h2M9 14h2M13 14h2M9 18h2M13 18h2"></path></svg>'
    };

    function renderWelcomeScreen(topicKey) {
      messagesEl.innerHTML = "";
      chatStarted = false;

      var tab = TAB_KEYS.indexOf(topicKey) >= 0 ? topicKey : "schemes";
      currentTopicKey = tab;
      var data = PROMPT_DATA[tab];
      var tTab = (PROMPT_TRANSLATIONS[currentLang] && PROMPT_TRANSLATIONS[currentLang][tab]) || null;
      var ui = getUi();
      var pillIndex = 0;

      var arrowSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"></path></svg>';

      var wrap = document.createElement("div");
      wrap.className = "vv-welcome" + (tab === "schemes" ? "" : " vv-welcome-compact");

      var inner = document.createElement("div");
      inner.className = "vv-welcome-inner";

      var contentEl = document.createElement("div");
      contentEl.className = "vv-welcome-content";

      contentEl.innerHTML =
        (tab === "schemes"
          ? '<h1>' + ui.welcomeTitle + '</h1>' +
            '<p class="vv-welcome-sub">' + escapeHtml(ui.welcomeSub) + '</p>'
          : "") +
        '<p class="vv-tab-desc">' + escapeHtml(tTab ? tTab.description : data.description) + '</p>' +
        '<div class="vv-subpill-row" id="vv-subpill-row"></div>' +
        '<div class="vv-prompts-list" id="vv-prompts-list"></div>';

      function makeChip(q, retrievalHint) {
        var item = document.createElement("button");
        item.className = "vv-prompt-item";
        item.setAttribute("data-query", escapeHtml(q));
        item.innerHTML = (TAB_ICONS[tab] || TAB_ICONS.schemes) + '<span>' + escapeHtml(q) + '</span>' +
          '<div class="vv-prompt-arrow">' + arrowSvg + '</div>';
        item.addEventListener("click", function(e) {
          e.preventDefault();
          e.stopPropagation();
          opened = true;
          panel.classList.add("vv-open");
          if (bubble) bubble.setAttribute("aria-expanded", "true");
          sendMessage(q, retrievalHint);
        });
        return item;
      }

      function renderChips() {
        var list = contentEl.querySelector("#vv-prompts-list");
        list.innerHTML = "";
        var tPill = (tTab && tTab.pills && tTab.pills[pillIndex]) || null;
        (data.pills[pillIndex].queries || []).forEach(function(q, qIdx) {
          var displayQ = (tPill && tPill.queries && tPill.queries[qIdx]) || q;
          list.appendChild(makeChip(displayQ, q));
        });
      }

      function renderSubpills() {
        var row = contentEl.querySelector("#vv-subpill-row");
        row.innerHTML = "";
        data.pills.forEach(function(p, i) {
          var tPill = (tTab && tTab.pills && tTab.pills[i]) || null;
          var b = document.createElement("button");
          b.type = "button";
          b.className = "vv-subpill" + (i === pillIndex ? " active" : "");
          b.setAttribute("aria-pressed", i === pillIndex ? "true" : "false");
          b.textContent = tPill ? tPill.label : p.label;
          b.addEventListener("click", function(e) {
            e.stopPropagation();
            pillIndex = i;
            renderSubpills();
            renderChips();
          });
          row.appendChild(b);
        });
      }

      renderSubpills();
      renderChips();

      inner.appendChild(contentEl);
      wrap.appendChild(inner);
      messagesEl.appendChild(wrap);
    }

    async function sendMessage(overrideText, retrievalHint) {
      var text = (typeof overrideText === "string" ? overrideText : input.value).trim();
      if (!text || sending) return;

      opened = true;
      panel.classList.add("vv-open");
      if (bubble) bubble.setAttribute("aria-expanded", "true");

      // Clear welcome screen before first real message
      if (messagesEl.querySelector(".vv-welcome")) {
        messagesEl.innerHTML = "";
      }
      chatStarted = true;

      // Show back button when in chat
      backBtn.style.display = "flex";

      var userMessage = appendMessage(text, "user");
      showMessageAtTop(userMessage);
      input.value = "";
      resizeInput();
      sending = true;
      sendBtn.disabled = true;
      showTyping();

      try {
        var res = await fetch(API_BASE + "/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: sessionId,
            message: text,
            language: currentLang,
            retrievalHint: typeof retrievalHint === "string" ? retrievalHint : ""
          })
        });
        var contentType = (res.headers.get && res.headers.get("content-type")) || "";

        if (res.ok && contentType.indexOf("text/plain") !== -1 && res.body && res.body.getReader) {
          // LLM answer: the text streams word by word into one bubble. After
          // the U+001E separator comes a JSON trailer with the cards,
          // suggestions, FAQs and related links for this answer.
          var SEP = String.fromCharCode(30);
          var reader = res.body.getReader();
          var decoder = new TextDecoder("utf-8");
          var raw = "";
          var shown = "";
          var botEl = null;
          while (true) {
            var chunk = await reader.read();
            if (chunk.done) break;
            raw += decoder.decode(chunk.value, { stream: true });
            var sepAt = raw.indexOf(SEP);
            var visible = sepAt === -1 ? raw : raw.slice(0, sepAt);
            if (visible && visible !== shown) {
              shown = visible;
              if (!botEl) {
                hideTyping();
                botEl = appendMessage(visible, "bot");
              } else {
                botEl.innerHTML = renderMessageHtml(visible);
                // A table can appear mid-stream: switch to the wide layout then.
                if (botEl.querySelector(".vv-table-wrap")) botEl.classList.add("vv-msg-wide");
              }
            }
          }
          raw += decoder.decode();
          hideTyping();
          if (!botEl) appendMessage(getUi().errorGeneric, "bot");
          if (botEl && shown) {
            attachAudioButton(botEl, shown);
            if (voiceEnabled) speakText(shown, currentLang);
          }
          var metaAt = raw.indexOf(SEP);
          var meta = null;
          if (metaAt !== -1) {
            try { meta = JSON.parse(raw.slice(metaAt + 1)); } catch (err) { meta = null; }
          }
          if (meta) renderAnswerExtras(meta);
          return;
        }

        var data = await res.json();
        hideTyping();

        if (!res.ok) {
          appendMessage(data.error || getUi().errorGeneric, "bot");
        } else {
          if (data.reply) {
            appendMessage(data.reply, "bot");
            if (voiceEnabled) speakText(data.reply, currentLang);
          }
          renderAnswerExtras(data);
        }
      } catch (e) {
        hideTyping();
        appendMessage(getUi().errorConnection, "bot");
      } finally {
        sending = false;
        sendBtn.disabled = false;
        input.focus();
      }
    }

    // Cards, related links, FAQs and follow-up suggestions shown under an
    // answer, whether it arrived as JSON or streamed with a trailer.
    function renderAnswerExtras(data) {
      if (Array.isArray(data.cards)) {
        data.cards.forEach(function (c) {
          if (c.type === "college") renderCollegeCard(c.data);
          if (c.type === "leadForm") renderLeadFormCard(c.data ? c.data.title : "");
          if (c.type === "examAlert") renderExamAlertCard(c.data);
          if (c.type === "compare") renderCompare(c.data);
          if (c.type === "top-colleges") renderTopColleges(c.data);
        });
      }

      if (Array.isArray(data.relatedLinks) && data.relatedLinks.length) {
        var rel = document.createElement("div");
        rel.className = "vv-related";
        rel.innerHTML = '<div class="vv-block-title">' + escapeHtml(getUi().relatedTitle) + '</div>';
        data.relatedLinks.forEach(function (l) {
          var a = document.createElement("a");
          a.className = "vv-related-link";
          a.href = safeHttpUrl(l.url, "https://www.nsic.co.in");
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = l.label;
          rel.appendChild(a);
        });
        messagesEl.appendChild(rel);
      }

      if (Array.isArray(data.faqs) && data.faqs.length) {
        var faq = document.createElement("div");
        faq.className = "vv-faq-block";
        faq.innerHTML = '<div class="vv-block-title">' + escapeHtml(getUi().faqTitle) + '</div>';
        data.faqs.forEach(function (f) {
          var btn = document.createElement("button");
          btn.className = "vv-faq-item";
          btn.type = "button";
          btn.textContent = "\u27A4 " + f.q;
          btn.addEventListener("click", function () { sendMessage(f.q); });
          faq.appendChild(btn);
        });
        messagesEl.appendChild(faq);
      }

      if (Array.isArray(data.suggestions) && data.suggestions.length) {
        var interested = document.createElement("div");
        interested.className = "vv-interested";
        interested.textContent = getUi().interestedTitle;
        messagesEl.appendChild(interested);
        renderSuggestions(data.suggestions);
      }
    }

    if (bubble) {
      bubble.addEventListener("click", function () {
        opened = !opened;
        panel.classList.toggle("vv-open", opened);
        bubble.setAttribute("aria-expanded", String(opened));
        if (opened && (!chatStarted || messagesEl.children.length === 0)) {
          renderWelcomeScreen();
        }
        if (opened && !greetedSession) {
          greetedSession = true;
          speakGreeting();
        }
        if (!opened) stopSpeaking();
        if (opened) input.focus();
      });
    }

    function goHome() {
      stopSpeaking();
      chatStarted = false;
      messagesEl.innerHTML = "";
      backBtn.style.display = "none";
      topicPillsEl.querySelectorAll(".vv-topic-pill").forEach(function(p, idx) {
        p.classList.toggle("active", idx === 0);
        p.style.background = "";
        p.style.color = "";
        p.style.borderColor = "";
      });
      renderWelcomeScreen("schemes");
    }

    // Home button & brand header click
    backBtn.addEventListener("click", goHome);
    var brandEl = root.querySelector(".vv-brand");
    if (brandEl) {
      brandEl.addEventListener("click", function () {
        if (chatStarted || currentTopicKey !== "schemes") goHome();
      });
    }

    closeBtn.addEventListener("click", function () {
      opened = false;
      stopSpeaking();
      panel.classList.remove("vv-open");
      if (bubble) {
        bubble.setAttribute("aria-expanded", "false");
        bubble.focus();
      }
    });

    // Topic pill click handlers - switch topics and show welcome screen
    topicPillsEl.querySelectorAll(".vv-topic-pill").forEach(function(pill) {
      pill.addEventListener("click", function() {
        var index = parseInt(pill.getAttribute("data-index"), 10);
        var key = ["schemes", "training", "tenders", "corporate"][index];
        topicPillsEl.querySelectorAll(".vv-topic-pill").forEach(function(p) {
          p.classList.remove("active");
          p.style.background = "";
          p.style.color = "";
          p.style.borderColor = "";
        });
        pill.classList.add("active");
        // Switch topic: reset chat and show welcome screen with this topic's queries
        stopSpeaking();
        chatStarted = false;
        backBtn.style.display = "none";
        messagesEl.innerHTML = "";
        renderWelcomeScreen(key);
      });
    });

    sendBtn.addEventListener("click", function() { sendMessage(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    input.addEventListener("input", resizeInput);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && opened) closeBtn.click();
    });

    document.addEventListener("click", function (e) {
      if (opened && !root.contains(e.target)) closeBtn.click();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
