import assert from "node:assert/strict";
import test from "node:test";
import { buildUserChatId, parseUserChatId } from "./chat-session.ts";

test("keeps generated ids intact when they contain hyphens", () => {
  const userKey = "abc-defghi123456";
  const chatId = "xyz-chatid123456";
  const parsed = parseUserChatId(buildUserChatId(userKey, chatId));
  assert.deepEqual(parsed, { userId: userKey, chatId });
});

test("does not merge two users who share an id prefix", () => {
  const first = parseUserChatId(buildUserChatId("abc-user-one1111", "chat-one-222222"));
  const second = parseUserChatId(buildUserChatId("abc-user-two2222", "chat-two-333333"));
  assert.notEqual(first.userId, second.userId);
  assert.equal(first.userId, "abc-user-one1111");
});

test("rejects malformed chat keys", () => {
  assert.throws(() => parseUserChatId("only-one-piece"));
  assert.throws(() => parseUserChatId("short~also"));
  assert.throws(() => parseUserChatId(""));
});
