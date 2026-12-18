const test = require("node:test");
const assert = require("node:assert");
const { retrieveContext, retrieveTopSources, getCompanyInfoBlock, raw } = require("./knowledgeBase");

test("loads NSIC schemes, centres, FAQs, and crawled pages", () => {
  assert.ok(raw.schemes.length >= 15);
  assert.ok(raw.centres.length >= 10);
  assert.ok(raw.faqs.length >= 5);
  assert.ok(raw.pages.length >= 50);
  assert.match(getCompanyInfoBlock(), /National Small Industries Corporation/i);
});

test("retrieveContext returns relevant NSIC content for SPRS and Raw Material Assistance", () => {
  const sprs = retrieveContext("Single Point Registration Scheme SPRS");
  assert.match(sprs, /Single Point Registration/i);

  const rma = retrieveContext("Raw Material Assistance Bank Guarantee");
  assert.match(rma, /Raw Material/i);
});

test("retrieveTopSources returns valid nsic.co.in URLs", () => {
  const sources = retrieveTopSources("NTSC Okhla training");
  assert.ok(sources.length > 0);
  assert.ok(sources[0].url.startsWith("https://www.nsic.co.in/"));
});
