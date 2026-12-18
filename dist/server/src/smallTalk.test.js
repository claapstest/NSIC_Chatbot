const test = require("node:test");
const assert = require("node:assert");
const { getSmallTalkReply } = require("./smallTalk");

test("replies naturally to greetings and NSIC identity questions", () => {
  assert.match(getSmallTalkReply("Hi"), /NSIC/i);
  assert.match(getSmallTalkReply("Who are you?"), /NSIC AI Assistant/i);
  assert.strictEqual(getSmallTalkReply("What is SPRS?"), "");
});

test("supports Hindi, Telugu, Tamil, Malayalam, and Kannada greetings", () => {
  assert.match(getSmallTalkReply("Hi", "hi"), /NSIC/);
  assert.match(getSmallTalkReply("Hi", "te"), /NSIC/);
  assert.match(getSmallTalkReply("Hi", "ta"), /NSIC/);
  assert.match(getSmallTalkReply("Hi", "ml"), /NSIC/);
  assert.match(getSmallTalkReply("Hi", "kn"), /NSIC/);
});
