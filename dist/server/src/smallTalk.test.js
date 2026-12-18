const test = require("node:test");
const assert = require("node:assert");
const { getSmallTalkReply } = require("./smallTalk");

test("replies naturally to greetings and NSIC identity questions", () => {
  assert.match(getSmallTalkReply("Hi"), /NSIC/i);
  assert.match(getSmallTalkReply("Who are you?"), /NSIC AI Assistant/i);
  assert.strictEqual(getSmallTalkReply("What is SPRS?"), "");
});
