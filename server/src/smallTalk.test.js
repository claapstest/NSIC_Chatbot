const test = require("node:test");
const assert = require("node:assert");
const { getSmallTalkReply } = require("./smallTalk");

test("replies naturally to greetings and NSIC identity questions", () => {
  assert.match(getSmallTalkReply("Hi"), /NSIC/i);
  assert.match(getSmallTalkReply("Who are you?"), /NSIC AI Assistant/i);
  assert.strictEqual(getSmallTalkReply("What is SPRS?"), "");
});

test("supports Hindi and Telugu greetings and falls back unsupported codes to English", () => {
  assert.match(getSmallTalkReply("Hi", "hi"), /नमस्ते/);
  assert.match(getSmallTalkReply("Hi", "te"), /నమస్కారం/);
  assert.match(getSmallTalkReply("Hi", "ta"), /Welcome to NSIC/i);
});
