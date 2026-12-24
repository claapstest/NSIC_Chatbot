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

// 3. Index remaining NSIC website pages, sister portals, and PDFs
const indexedUrls = new Set([
  ...schemes.map((s) => s.url),
  ...centres.map((c) => c.url),
]);

for (const page of pages) {
  if (indexedUrls.has(page.url)) continue;
  const cleanTitle = String(page.title || "").split("|")[0].split(" - NSIC")[0].trim();
  const parts = splitIntoChunks(page.text, 1400, 180);
  parts.forEach((part, idx) => {
    const text = `[NSIC ${page.section}: ${cleanTitle} | URL: ${page.url}]\n${part}`;
    chunks.push({
      type: page.section === "PDF" ? "pdf" : "page",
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

// 5. Index structured overview summaries so count/list questions match accurately
const schemeListText = schemes.map((s, i) => `${i + 1}. ${s.name} (${s.category})`).join("\n");
chunks.push({
  type: "scheme",
  id: "overview-all-schemes",
  name: "All NSIC Schemes Overview",
  title: `NSIC Schemes (${schemes.length} Schemes)`,
  url: "https://www.nsic.co.in/Schemes/SinglePointRegistration",
  section: "Schemes",
  text: `[NSIC Schemes Overview | Total: ${schemes.length} Schemes | URL: https://www.nsic.co.in/]\nNSIC offers ${schemes.length} MSME support schemes:\n${schemeListText}`,
  searchText: `how many schemes total schemes list all schemes msme schemes ${schemeListText}`.toLowerCase(),
});

const centreListText = centres.map((c, i) => `${i + 1}. ${c.name} (${c.location})`).join("\n");
chunks.push({
  type: "centre",
  id: "overview-all-centres",
  name: "All NSIC NTSC Centres Overview",
  title: `NSIC Technical Services Centres (${centres.length} Entries)`,
  url: "https://www.nsic.co.in/NTSC/Index",
  section: "NTSC",
  text: `[NSIC Technical Services Centres Overview | URL: https://www.nsic.co.in/NTSC/Index]\nNSIC operates Technical Services Centres (NTSCs), Technology Incubation, EOP, and Material Testing Labs:\n${centreListText}`,
  searchText: `how many ntsc training centres centers list all centres ${centreListText}`.toLowerCase(),
});

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "for", "of", "to", "in", "on", "and", "or",
  "what", "which", "how", "do", "does", "i", "me", "my", "you", "your",
  "can", "please", "tell", "about", "want", "need", "with", "get", "give",
  "nsic", "website", "information", "details", "many", "there", "available",
  "list", "all", "total", "some", "any", "show", "explain"
]);

const TYPO_MAP = {
  schema: "scheme",
  schemas: "schemes",
  scheem: "scheme",
  scheems: "schemes",
  traning: "training",
  centers: "centres",
  center: "centre",
  registartion: "registration",
  okla: "okhla",
  sarthi: "saarthi",
  sarathi: "saarthi",
  msmi: "msme",
  nsik: "nsic",
  ntse: "ntsc",
};

const SYNONYM_GROUPS = [
  ["sprs", "single", "point", "registration", "emd", "earnest", "procurement"],
  ["rma", "raw", "material", "assistance", "bank", "guarantee"],
  ["imss", "input", "material", "support"],
  ["awrt", "wholesalers", "retail", "traders"],
  ["nssh", "scheduled", "caste", "tribe", "hub"],
  ["ntsc", "training", "skill", "incubation", "testing", "lab", "nabl"],
  ["msmemart", "global", "mart", "infomadiary", "marketing"],
  ["loan", "credit", "finance", "discounting", "bill"],
  ["office", "branch", "contact", "address", "phone", "okhla"],
];

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((w) => TYPO_MAP[w] || w)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function expandTokens(tokens) {
  const expanded = new Set(tokens);
  for (const group of SYNONYM_GROUPS) {
    if (tokens.some((t) => group.includes(t))) {
      for (const term of group) expanded.add(term);
    }
  }
  return [...expanded];
}

// Precompute term frequencies per chunk and IDF over the corpus for BM25 scoring.
const chunkTermFreqs = [];
let totalTokens = 0;
const df = new Map();

for (const chunk of chunks) {
  const tokens = tokenize(chunk.searchText);
  totalTokens += tokens.length;
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  chunkTermFreqs.push({ tf, len: tokens.length });
}

const avgLen = chunks.length ? totalTokens / chunks.length : 1;
const totalDocs = chunks.length || 1;
const idf = new Map(
  [...df].map(([token, count]) => [
    token,
    Math.log(1 + (totalDocs - count + 0.5) / (count + 0.5)),
  ])
);

const vocabList = [...df.keys()];

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    let prev = dp[0];
    dp[0] = j;
    for (let i = 1; i <= a.length; i++) {
      const tmp = dp[i];
      dp[i] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[i], dp[i - 1]);
      prev = tmp;
    }
  }
  return dp[a.length];
}

function resolveFuzzyTokens(tokens) {
  const resolved = [];
  for (const t of tokens) {
    resolved.push(t);
    if (!df.has(t) && t.length >= 4) {
      let best = null;
      let bestDf = 0;
      for (const v of vocabList) {
        if (Math.abs(v.length - t.length) <= 1 && v[0] === t[0] && editDistance(t, v) === 1) {
          const count = df.get(v) || 0;
          if (count > bestDf) {
            bestDf = count;
            best = v;
          }
        }
      }
      if (best) resolved.push(best);
    }
  }
  return [...new Set(resolved)];
}

function scoreChunks(query) {
  const rawTokens = [...new Set(tokenize(query))];
  if (rawTokens.length === 0) return [];
  const baseTokens = resolveFuzzyTokens(rawTokens);

  const expandedTokens = expandTokens(baseTokens);
  const q = String(query || "").toLowerCase();
  const k1 = 1.2;
  const b = 0.65;

  const scored = chunks.map((chunk, idx) => {
    const { tf, len } = chunkTermFreqs[idx];
    let score = 0;

    for (const token of expandedTokens) {
      const freq = tf.get(token) || 0;
      if (!freq) continue;
      const weight = baseTokens.includes(token) ? 1.0 : 0.35;
      const tokenIdf = idf.get(token) || 1;
      const tfNorm = (freq * (k1 + 1)) / (freq + k1 * (1 - b + (b * len) / avgLen));
      score += weight * tokenIdf * tfNorm;
    }

    if (chunk.name && q.includes(chunk.name.toLowerCase())) {
      score += 6;
    }
    const titleLower = String(chunk.title || "").toLowerCase();
    for (const token of baseTokens) {
      if (titleLower.includes(token)) score += 1.5;
    }
    if (chunk.type === "scheme" && /\b(schemes?|schemas?|sprs|rma|raw material|bill discounting|credit|imss|awrt|nssh|saarthi|global mart|msmemart)\b/i.test(q)) {
      score += 1.5;
    }
    if (chunk.type === "pdf") {
      score *= 0.85;
    }
    return { chunk, score };
  });

  scored.sort((a, bScore) => bScore.score - a.score);
  return scored.filter((s) => s.score > 0);
}

function retrieveContext(query, maxChunks = 9) {
  const ranked = scoreChunks(query);
  const selected = [];
  const perUrlCount = new Map();

  for (const item of ranked) {
    const url = item.chunk.url || item.chunk.id;
    const count = perUrlCount.get(url) || 0;
    if (count >= 2) continue;
    perUrlCount.set(url, count + 1);
    selected.push(item);
    if (selected.length >= maxChunks) break;
  }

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
