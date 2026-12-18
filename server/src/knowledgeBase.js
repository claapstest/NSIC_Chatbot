const fs = require("fs");
const path = require("path");

const KB_DIR = path.join(__dirname, "..", "knowledge-base");

function loadJson(filename) {
  const filePath = path.join(KB_DIR, filename);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const company = loadJson("company.json");
const schemes = loadJson("schemes.json");
const centres = loadJson("centres.json");
const faqs = loadJson("faqs.json");
const pages = loadJson("nsic-pages.json");

const chunks = [];

function splitIntoChunks(text, maxLen = 1400, overlap = 180) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const lines = clean.split("\n");
  const result = [];
  let current = "";

  for (const line of lines) {
    if (current.length + line.length + 1 > maxLen && current.length > 0) {
      result.push(current.trim());
      const tail = current.slice(-overlap);
      current = tail + "\n" + line;
    } else {
      current = current ? current + "\n" + line : line;
    }
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

// 1. Index structured schemes
for (const scheme of schemes) {
  const parts = splitIntoChunks(scheme.text, 1400, 180);
  parts.forEach((part, idx) => {
    const text = `[Scheme: ${scheme.name} | Category: ${scheme.category} | URL: ${scheme.url}]\n${part}`;
    chunks.push({
      type: "scheme",
      id: `${scheme.id}-${idx}`,
      name: scheme.name,
      title: scheme.name,
      url: scheme.url,
      section: "Schemes",
      text,
      searchText: `${scheme.name} ${scheme.category} ${scheme.id.replace(/-/g, " ")} ${part}`.toLowerCase(),
    });
  });
}

// 2. Index NTSC / training centres / incubation / testing labs
for (const centre of centres) {
  const parts = splitIntoChunks(centre.text, 1400, 180);
  parts.forEach((part, idx) => {
    const text = `[NTSC / Training & Technical Centre: ${centre.name} | Location: ${centre.location} | URL: ${centre.url}]\n${part}`;
    chunks.push({
      type: "centre",
      id: `${centre.id}-${idx}`,
      name: centre.name,
      title: centre.name,
      url: centre.url,
      section: "NTSC",
      text,
      searchText: `${centre.name} ${centre.location} ${centre.id.replace(/-/g, " ")} ${part}`.toLowerCase(),
    });
  });
}

// 3. Index remaining NSIC website pages (Corporate, Info, Tenders, Media, Careers, Home)
const indexedUrls = new Set([
  ...schemes.map((s) => s.url),
  ...centres.map((c) => c.url),
]);

for (const page of pages) {
  if (indexedUrls.has(page.url)) continue;
  const cleanTitle = String(page.title || "").split("|")[0].split(" - NSIC")[0].trim();
  const parts = splitIntoChunks(page.text, 1400, 180);
  parts.forEach((part, idx) => {
    const text = `[NSIC Page: ${cleanTitle} | Section: ${page.section} | URL: ${page.url}]\n${part}`;
    chunks.push({
      type: "page",
      id: `${page.section.toLowerCase()}-${chunks.length}-${idx}`,
      name: cleanTitle,
      title: cleanTitle,
      url: page.url,
      section: page.section,
      text,
      searchText: `${cleanTitle} ${page.section} ${part}`.toLowerCase(),
    });
  });
}

// 4. Index FAQs
for (const faq of faqs) {
  const text = `[NSIC FAQ | URL: ${faq.url}]\nQ: ${faq.question}\nA: ${faq.answer}`;
  chunks.push({
    type: "faq",
    id: `faq-${faq.id}`,
    name: faq.question,
    title: faq.question,
    url: faq.url,
    section: "FAQ",
    text,
    searchText: `${faq.question} ${faq.answer}`.toLowerCase(),
  });
}

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "for", "of", "to", "in", "on", "and", "or",
  "what", "which", "how", "do", "does", "i", "me", "my", "you", "your",
  "can", "please", "tell", "about", "want", "need", "with", "get", "give",
  "nsic", "website", "information", "details"
]);

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

// Inverse document frequency over the chunk corpus.
const idf = (() => {
  const df = new Map();
  for (const chunk of chunks) {
    for (const token of new Set(tokenize(chunk.searchText))) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }
  const total = chunks.length || 1;
  return new Map([...df].map(([token, count]) => [token, Math.log(1 + total / count)]));
})();

function scoreChunks(query) {
  const queryTokens = [...new Set(tokenize(query))];
  if (queryTokens.length === 0) return [];

  const q = String(query || "").toLowerCase();
  const scored = chunks.map((chunk) => {
    let score = 0;
    for (const token of queryTokens) {
      if (chunk.searchText.includes(token)) {
        score += idf.get(token) || 1;
      }
    }
    if (chunk.name && q.includes(chunk.name.toLowerCase())) {
      score += 6;
    }
    if (chunk.type === "scheme" && /\b(scheme|sprs|rma|raw material|bill discounting|credit|imss|awrt|nssh|saarthi|global mart|msmemart)\b/i.test(q)) {
      score += 1.5;
    }
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score > 0);
}

function retrieveContext(query, maxChunks = 7) {
  const selected = scoreChunks(query).slice(0, maxChunks);
  return selected.map((s) => s.chunk.text).join("\n\n");
}

function retrieveTopSources(query, maxSources = 3) {
  const scored = scoreChunks(query);
  const seen = new Set();
  const sources = [];
  for (const { chunk } of scored) {
    if (!chunk.url || seen.has(chunk.url)) continue;
    seen.add(chunk.url);
    sources.push({
      label: chunk.title || chunk.name || "NSIC Page",
      url: chunk.url,
    });
    if (sources.length >= maxSources) break;
  }
  return sources;
}

function getCompanyInfoBlock() {
  const c = company.contact || {};
  const portals = (company.portals || []).map((p) => `${p.name}: ${p.url}`).join("; ");
  return `${company.name} (${company.website}) — ${company.certification} under ${company.ministry}. CIN: ${company.cin}. Mission: ${company.mission} Services: ${(company.servicesOffered || []).join(", ")}. Key Portals: ${portals}. Head Office: ${c.headOffice || "NSIC Bhawan, Okhla Industrial Estate, New Delhi - 110020"}. Phone: ${c.phone || "+91-11-26926275, 26926370"}. Working Hours: ${c.workingDays || "Monday to Friday"}, ${c.workingHours || "9:30 AM to 6:00 PM"}.`;
}

module.exports = {
  retrieveContext,
  retrieveTopSources,
  scoreChunks,
  getCompanyInfoBlock,
  raw: { company, schemes, centres, faqs, pages },
};
