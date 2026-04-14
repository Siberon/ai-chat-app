"use client";

import { useMemo, useState } from "react";

import { createChatStream } from "../../lib/api/chat";
import { readTextStream } from "../../lib/chat/stream";
import type { ChatMessage, ChatRequestMessage } from "../../lib/chat/types";

import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";

const MAX_CONTEXT_MESSAGES = 12;
const MAX_CONTEXT_CHARACTERS = 12000;

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${role}-${Date.now()}`,
    role,
    content
  };
}

function prepareContextMessages(messages: ChatMessage[]): ChatRequestMessage[] {
  const recentMessages = messages.slice(-MAX_CONTEXT_MESSAGES);
  const trimmedMessages: ChatRequestMessage[] = [];
  let remainingCharacters = MAX_CONTEXT_CHARACTERS;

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
        trimmedMessages.unshift({ role: message.role, content: truncatedContent });
      }

      break;
    }

    trimmedMessages.unshift({ role: message.role, content });
    remainingCharacters -= content.length;

    if (remainingCharacters <= 0) {
      break;
    }
  }

  return trimmedMessages;
}

export function ChatContainer() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasMessages = useMemo(() => messages.length > 0, [messages.length]);

  async function handleSubmit(content: string) {
    const userMessage = createMessage("user", content);
    const assistantMessage = createMessage("assistant", "");
    const nextMessages = [...messages, userMessage, assistantMessage];

    setError(null);
    setMessages(nextMessages);
    setIsGenerating(true);

    try {
      const responseStream = await createChatStream(prepareContextMessages(nextMessages));

      await readTextStream(responseStream, (chunk) => {
        setMessages((currentMessages) =>
          currentMessages.map((message, index) =>
            index === currentMessages.length - 1
              ? { ...message, content: `${message.content}${chunk}` }
              : message
          )
        );
      });
    } catch (streamError) {
      const message =
        streamError instanceof Error ? streamError.message : "Something went wrong while generating a response.";

      setMessages((currentMessages) =>
        currentMessages.map((currentMessage) =>
          currentMessage.id === assistantMessage.id
            ? { ...currentMessage, content: `Sorry, I hit an error: ${message}` }
            : currentMessage
        )
      );
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section className="flex h-full w-full flex-col space-y-4">
      <header className="space-y-3">
        <div className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          Streaming AI Chat
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
            Production-ready chat experience with streaming responses
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            Send a prompt, stream the assistant response token by token, and keep a bounded conversation history for
            context on every request.
          </p>
        </div>
      </header>

      <MessageList messages={messages} isGenerating={isGenerating} />

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {isGenerating
            ? "Generating response..."
            : hasMessages
              ? "Conversation memory is trimmed automatically to stay within a safe budget."
              : "Your conversation stays in local UI state and recent messages are sent as context."}
        </p>
        {error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : null}
      </div>

      <ChatInput disabled={isGenerating} onSubmit={handleSubmit} />
    </section>
  );
}
