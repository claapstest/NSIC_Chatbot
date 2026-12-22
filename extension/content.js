(function () {
  var DEFAULT_API_BASE = "https://nsic-chatbot.onrender.com";

  function injectWidget(apiBase) {
    if (document.getElementById("vv-chat-root") || document.getElementById("nsic-demo-embed")) return;
    var base = String(apiBase || DEFAULT_API_BASE).replace(/\/+$/, "");
    var s = document.createElement("script");
    s.id = "nsic-demo-embed";
    s.src = base + "/widget/embed.js?v=" + Date.now();
    s.setAttribute("data-api-base", base);
    document.body.appendChild(s);
  }

  try {
    chrome.storage.local.get(["nsicApiBase"], function (res) {
      injectWidget((res && res.nsicApiBase) || DEFAULT_API_BASE);
    });
  } catch (e) {
    injectWidget(DEFAULT_API_BASE);
  }
})();
