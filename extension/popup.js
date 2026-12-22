var DEFAULT_API_BASE = "https://nsic-chatbot.onrender.com";
var input = document.getElementById("apiBase");
var saveBtn = document.getElementById("saveBtn");
var statusEl = document.getElementById("status");

chrome.storage.local.get(["nsicApiBase"], function (res) {
  input.value = (res && res.nsicApiBase) || DEFAULT_API_BASE;
});

saveBtn.addEventListener("click", function () {
  var val = (input.value || DEFAULT_API_BASE).trim().replace(/\/+$/, "");
  chrome.storage.local.set({ nsicApiBase: val }, function () {
    statusEl.textContent = "Saved! Refresh nsic.co.in to apply.";
  });
});
