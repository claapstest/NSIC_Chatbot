const test = require("node:test");
const assert = require("node:assert");
const { classifyIntent } = require("./retrieval");

test("classifies NSIC intents accurately", () => {
  assert.strictEqual(classifyIntent("Tell me about Single Point Registration Scheme").intent, "sprs");
  assert.strictEqual(classifyIntent("How does Raw Material Assistance work?").intent, "finance");
  assert.strictEqual(classifyIntent("What training courses are at NTSC Okhla?").intent, "training");
  assert.strictEqual(classifyIntent("How to register on MSME Global Mart?").intent, "marketing");
  assert.strictEqual(classifyIntent("What is the National SC ST Hub?").intent, "nssh");
  assert.strictEqual(classifyIntent("Where is NSIC Head Office?").intent, "corporate");
  assert.strictEqual(classifyIntent("I want a callback from an NSIC officer").intent, "counselling");
});
