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
  var UI_TEXT = {
    en: {
      subtitle: "MSME Support & Schemes Guide",
      tabs: ["Schemes", "Training & NTSC", "Tenders & Info", "About & Offices"],
      welcomeTitle: 'Explore MSME Support with <span class="vv-accent">NSIC Assistant</span>',
      welcomeSub: "Get quick, accurate information on NSIC schemes, SPRS registration, finance, skill training, and offices.",
      callbackBtn: "Request NSIC Callback",
      placeholder: "Ask your query about NSIC schemes or services...",
      thinking: "NSIC AI is thinking",
      disclaimer: "NSIC Assistant is experimental & accuracy might vary"
    },
    hi: {
      subtitle: "MSME सहायता एवं योजना मार्गदर्शक",
      tabs: ["योजनाएं", "प्रशिक्षण व NTSC", "टेंडर व जानकारी", "परिचय व कार्यालय"],
      welcomeTitle: '<span class="vv-accent">NSIC सहायक</span> के साथ MSME सहायता जानें',
      welcomeSub: "NSIC योजनाओं, SPRS पंजीकरण, वित्त, कौशल प्रशिक्षण और कार्यालयों की सटीक जानकारी प्राप्त करें।",
      callbackBtn: "NSIC कॉलबैक का अनुरोध करें",
      placeholder: "NSIC योजनाओं या सेवाओं के बारे में पूछें...",
      thinking: "NSIC AI सोच रहा है",
      disclaimer: "NSIC सहायक प्रयोगात्मक है और सटीकता भिन्न हो सकती है"
    },
    te: {
      subtitle: "MSME సహాయం & పథకాల మార్గదర్శి",
      tabs: ["పథకాలు", "శిక్షణ & NTSC", "టెండర్లు & సమాచారం", "గురించి & కార్యాలయాలు"],
      welcomeTitle: '<span class="vv-accent">NSIC అసిస్టెంట్</span>తో MSME సహాయాన్ని తెలుసుకోండి',
      welcomeSub: "NSIC పథకాలు, SPRS రిజిస్ట్రేషన్, ఆర్థిక సహాయం, నైపుణ్య శిక్షణ మరియు కార్యాలయాలపై త్వరగా సమాచారం పొందండి.",
      callbackBtn: "NSIC కాల్‌బ్యాಕ್ అభ్యర్థించండి",
      placeholder: "NSIC పథకాలు లేదా సేవల గురించి అడగండి...",
      thinking: "NSIC AI ఆలోచిస్తోంది",
      disclaimer: "NSIC అసిస్టెంట్ ప్రయోగాత్మకమైనది & ఖచ్చితత్వం మారవచ్చు"
    },
    ta: {
      subtitle: "MSME உதவி & திட்டங்கள் வழிகாட்டி",
      tabs: ["திட்டங்கள்", "பயிற்சி & NTSC", "டெண்டர்கள் & தகவல்", "பற்றி & அலுவலகங்கள்"],
      welcomeTitle: '<span class="vv-accent">NSIC உதவியாளர்</span> மூலம் MSME உதவியை அறியுங்கள்',
      welcomeSub: "NSIC திட்டங்கள், SPRS பதிவு, நிதி, திறன் பயிற்சி மற்றும் அலுவலகங்கள் பற்றிய தகவல்களை உடனுக்குடன் பெறுங்கள்.",
      callbackBtn: "NSIC அழைப்புக்கு கோரவும்",
      placeholder: "NSIC திட்டங்கள் அல்லது சேவைகள் பற்றி கேளுங்கள்...",
      thinking: "NSIC AI சிந்திக்கிறது",
      disclaimer: "NSIC உதவியாளர் சோதனை நிலையில் உள்ளது; துல்லியம் மாறுபடலாம்"
    },
    ml: {
      subtitle: "MSME സഹായവും പദ്ധതികളും",
      tabs: ["പദ്ധതികൾ", "പരിശീലനം & NTSC", "ടെൻഡറുകൾ & വിവരങ്ങൾ", "കുറിച്ച് & ഓഫീസുകൾ"],
      welcomeTitle: '<span class="vv-accent">NSIC അസിസ്റ്റന്റ്</span> വഴി MSME സഹായം അറിയൂ',
      welcomeSub: "NSIC പദ്ധതികൾ, SPRS രജിസ്ട്രേഷൻ, ധനസഹായം, നൈപുണ്യ പരിശീലനം, ഓഫീസുകൾ എന്നിവയെക്കുറിച്ചുള്ള വിവരങ്ങൾ നേടൂ.",
      callbackBtn: "NSIC കോൾബാക്ക് അഭ്യർത്ഥിക്കുക",
      placeholder: "NSIC പദ്ധതികളെയോ സേവനങ്ങളെയോ കുറിച്ച് ചോദിക്കൂ...",
      thinking: "NSIC AI ചിന്തിക്കുന്നു",
      disclaimer: "NSIC അസിസ്റ്റന്റ് പരീക്ഷണാത്മകമാണ്; കൃത്യത വ്യത്യാസപ്പെടാം"
    },
    kn: {
      subtitle: "MSME ನೆರವು ಮತ್ತು ಯೋಜನೆಗಳ ಮಾರ್ಗದರ್ಶಿ",
      tabs: ["ಯೋಜನೆಗಳು", "ತರಬೇತಿ & NTSC", "ಟೆಂಡರ್ & ಮಾಹಿತಿ", "ಬಗ್ಗೆ & ಕಚೇರಿಗಳು"],
      welcomeTitle: '<span class="vv-accent">NSIC ಸಹಾಯಕ</span>ದೊಂದಿಗೆ MSME ನೆರವು ಪಡೆಯಿರಿ',
      welcomeSub: "NSIC ಯೋಜನೆಗಳು, SPRS ನೋಂದಣಿ, ಹಣಕಾಸು, ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಕಚೇರಿಗಳ ಬಗ್ಗೆ ತ್ವರಿತ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.",
      callbackBtn: "NSIC ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿಸಿ",
      placeholder: "NSIC ಯೋಜನೆಗಳು ಅಥವಾ ಸೇವೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ...",
      thinking: "NSIC AI ಯೋಚಿಸುತ್ತಿದೆ",
      disclaimer: "NSIC ಸಹಾಯಕ ಪ್ರಾಯೋಗಿಕವಾಗಿದೆ ಮತ್ತು ನಿಖರತೆ ಬದಲಾಗಬಹುದು"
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
      ".vv-brand{display:flex;align-items:center;gap:10px}" +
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
      "#vv-chat-inputbar{display:flex;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:5px 10px;transition:border-color .2s}" +
      "#vv-chat-inputbar:focus-within{border-color:#e87a14}" +
      "#vv-chat-input{flex:1;border:none;background:transparent;padding:7px 0;font-size:14px;outline:none;resize:none;max-height:72px;font-family:inherit;color:#1e293b}" +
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
    var backIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"></path></svg>';
    var sendIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>';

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
      sendMessage("I want to request a callback from an NSIC representative");
    });
    var input = root.querySelector("#vv-chat-input");
    var sendBtn = root.querySelector("#vv-chat-send");
    var sessionId = getSessionId();
    var currentLang = getSavedLanguage();
    var langSelect = root.querySelector("#vv-lang-select");
    var subtitleEl = root.querySelector(".vv-brand-text p");
    var disclaimerEl = root.querySelector(".vv-disclaimer");
    var sending = false;
    var opened = false;
    var chatStarted = false;
    var currentTopicKey = "schemes";

    function getUi() {
      return UI_TEXT[currentLang] || UI_TEXT.en;
    }

    function applyLanguageUi() {
      var ui = getUi();
      if (langSelect) langSelect.value = currentLang;
      if (subtitleEl) subtitleEl.textContent = ui.subtitle;
      if (counsellingBtn) counsellingBtn.textContent = ui.callbackBtn;
      if (input) input.placeholder = ui.placeholder;
      if (disclaimerEl) disclaimerEl.textContent = ui.disclaimer;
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
      });
    }
    applyLanguageUi();

    function appendMessage(text, sender) {
      var el = document.createElement("div");
      el.className = "vv-msg " + (sender === "user" ? "vv-msg-user" : "vv-msg-bot");
      el.innerHTML = renderMessageHtml(text);
      if (el.querySelector(".vv-table-wrap")) el.classList.add("vv-msg-wide");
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

      var card = document.createElement("div");
      card.className = "vv-form-card";
      card.innerHTML =
        '<div class="vv-form-title"><span>' + escapeHtml(titleText || "Request Callback from NSIC") + '</span><button class="vv-form-back" type="button">Back to chat</button></div>' +
        '<p class="vv-form-description">Share your details to request a callback from an NSIC representative.</p>' +
        '<div class="vv-form-fields">' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-name">Full name</label><input type="text" class="vv-input" id="vv-lead-name" name="name" autocomplete="name" placeholder="Enter your name" required></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-phone">Mobile number</label><input type="tel" class="vv-input" id="vv-lead-phone" name="phone" autocomplete="tel" placeholder="Enter your mobile number" required></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-email">Email address (optional)</label><input type="email" class="vv-input" id="vv-lead-email" name="email" autocomplete="email" placeholder="Enter your email address"></div>' +
        '<div class="vv-field-group"><label class="vv-label" for="vv-lead-interest">Scheme or service of interest</label><input type="text" class="vv-input" id="vv-lead-interest" name="interest" placeholder="e.g. SPRS, Raw Material Assistance, NTSC Training"></div>' +
        '</div>' +
        '<button class="vv-submit-btn" id="vv-lead-submit" type="button">Request callback</button>';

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
          alert("Please enter your name and phone number!");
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
        '<p class="vv-tab-desc">' + escapeHtml(data.description) + '</p>' +
        '<div class="vv-subpill-row" id="vv-subpill-row"></div>' +
        '<div class="vv-prompts-list" id="vv-prompts-list"></div>';

      function makeChip(q) {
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
          sendMessage(q);
        });
        return item;
      }

      function renderChips() {
        var list = contentEl.querySelector("#vv-prompts-list");
        list.innerHTML = "";
        (data.pills[pillIndex].queries || []).forEach(function(q) {
          list.appendChild(makeChip(q));
        });
      }

      function renderSubpills() {
        var row = contentEl.querySelector("#vv-subpill-row");
        row.innerHTML = "";
        data.pills.forEach(function(p, i) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "vv-subpill" + (i === pillIndex ? " active" : "");
          b.setAttribute("aria-pressed", i === pillIndex ? "true" : "false");
          b.textContent = p.label;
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

    async function sendMessage(overrideText) {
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
          body: JSON.stringify({ sessionId: sessionId, message: text, language: currentLang })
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
          if (!botEl) appendMessage("Something went wrong. Please try again.", "bot");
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
          appendMessage(data.error || "Something went wrong. Please try again.", "bot");
        } else {
          if (data.reply) appendMessage(data.reply, "bot");
          renderAnswerExtras(data);
        }
      } catch (e) {
        hideTyping();
        appendMessage("Connection issue. Please verify server status.", "bot");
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
        rel.innerHTML = '<div class="vv-block-title">Related Links</div>';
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
        faq.innerHTML = '<div class="vv-block-title">FAQs</div>';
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
        interested.textContent = "You might be interested in:";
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
        if (opened) input.focus();
      });
    }

    // Back to topics button
    backBtn.addEventListener("click", function () {
      chatStarted = false;
      messagesEl.innerHTML = "";
      backBtn.style.display = "none";
      renderWelcomeScreen();
    });

    closeBtn.addEventListener("click", function () {
      opened = false;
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
        pill.style.background = "#ff6803";
        pill.style.color = "#fff";
        pill.style.borderColor = "#ff6803";
        // Switch topic: reset chat and show welcome screen with this topic's queries
        chatStarted = false;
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
