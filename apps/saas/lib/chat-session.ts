const SEPARATOR = "~";
const ID_PATTERN = /^[A-Za-z0-9_-]{8,40}$/;

export function buildUserChatId(userKey: string, chatId: string): string {
  return `${userKey}${SEPARATOR}${chatId}`;
}

/** Splits a client chat key without using "-" which appears inside generated ids. */
export function parseUserChatId(userChatId: string): { userId: string; chatId: string } {
  if (typeof userChatId !== "string" || userChatId.length > 90) {
    throw new Error("Invalid chat id");
  }
  const separatorIndex = userChatId.indexOf(SEPARATOR);
  if (separatorIndex <= 0) {
    throw new Error("Invalid chat id");
  }
  const userId = userChatId.slice(0, separatorIndex);
  const chatId = userChatId.slice(separatorIndex + 1);
  if (!ID_PATTERN.test(userId) || !ID_PATTERN.test(chatId) || chatId.includes(SEPARATOR)) {
    throw new Error("Invalid chat id");
  }
  return { userId, chatId };
}
