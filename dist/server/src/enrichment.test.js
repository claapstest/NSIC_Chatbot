const test = require("node:test");
const assert = require("node:assert");
const { pickFaqs, buildRelatedLinks } = require("./enrichment");

test("pickFaqs returns NSIC FAQs", () => {
  const result = pickFaqs("Single Point Registration SPRS");
  assert.ok(result.length > 0);
  assert.ok(result[0].q && result[0].a);
});

test("buildRelatedLinks returns nsic.co.in links", () => {
  const links = buildRelatedLinks("Raw Material Assistance");
  assert.ok(links.length > 0);
  assert.ok(links[0].url.startsWith("https://www.nsic.co.in/"));
});
