// Per-answer enrichment: FAQ chips and Related Links for the chat response.
// Data comes only from the NSIC knowledge base.
const fs = require("fs");
const path = require("path");
const { retrieveTopSources } = require("./knowledgeBase");

const faqs = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "knowledge-base", "faqs.json"), "utf8")
);

function pickFaqs(message) {
  const words = String(message || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  const scored = faqs
    .map((f) => {
      const hay = `${f.question} ${f.answer}`.toLowerCase();
      const score = words.filter((w) => hay.includes(w)).length;
      return { f, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ f }) => f);

  const list = scored.length ? scored : faqs.slice(0, 2);
  return list.slice(0, 3).map((f) => ({ q: f.question, a: f.answer }));
}

function buildRelatedLinks(message) {
  const links = retrieveTopSources(message, 3);
  if (!links.length) {
    links.push({ label: "NSIC Official Website", url: "https://www.nsic.co.in/" });
  }
  return links.slice(0, 3);
}

module.exports = { pickFaqs, buildRelatedLinks };
