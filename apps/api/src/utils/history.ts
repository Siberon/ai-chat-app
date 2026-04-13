import type { ChatMessage } from "../types/chat.js";

const MAX_HISTORY_MESSAGES = 12;
const MAX_TOTAL_CHARACTERS = 12000;

export function clampChatHistory(messages: ChatMessage[]): ChatMessage[] {
  const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);
  const trimmedMessages: ChatMessage[] = [];
  let remainingCharacters = MAX_TOTAL_CHARACTERS;

  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const message = recentMessages[index];
    const content = message.content.trim();

    if (!content) {
      continue;
    }

    if (content.length > remainingCharacters) {
      const sliceStart = Math.max(content.length - remainingCharacters, 0);
      const truncatedContent = content.slice(sliceStart).trim();

      if (truncatedContent) {
        trimmedMessages.unshift({
          ...message,
          content: truncatedContent
        });
      }

      break;
    }

    trimmedMessages.unshift({
      ...message,
      content
    });

    remainingCharacters -= content.length;

    if (remainingCharacters <= 0) {
      break;
    }
  }

  return trimmedMessages;
}
