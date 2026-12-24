const test = require("node:test");
const assert = require("node:assert");
const { decideQuestionScope } = require("./scopeGuard");

test("keeps NSIC queries in scope and rejects unrelated requests", () => {
  assert.strictEqual(decideQuestionScope("Contact NSIC Head Office", "corporate", "NSIC Bhawan", []), "company");
  assert.strictEqual(decideQuestionScope("What is SPRS?", "sprs", "SPRS details", []), "knowledge");
  assert.strictEqual(decideQuestionScope("Tell me about the national SC and St hub.", "nssh", "NSSH details", []), "knowledge");
  assert.strictEqual(decideQuestionScope("Tell me about the national SC and HT hub.", "general", "NSSH details", [], 6.0), "knowledge");
  assert.strictEqual(decideQuestionScope("Write a poem about clouds", "general", "", []), "out-of-scope");
  assert.strictEqual(
    decideQuestionScope("what is chatbot", "general", "some previous NSIC context", [{ role: "user", content: "Tell me about SPRS" }]),
    "out-of-scope"
  );
  assert.strictEqual(
    decideQuestionScope("How do I apply for it?", "general", "SPRS apply online", [{ role: "user", content: "Tell me about SPRS" }]),
    "knowledge"
  );
});
