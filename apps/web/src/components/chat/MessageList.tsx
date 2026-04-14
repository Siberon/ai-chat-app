"use client";

import { useEffect, useRef } from "react";

import type { ChatMessage } from "../../lib/chat/types";

import { MessageItem } from "./MessageItem";

interface MessageListProps {
  messages: ChatMessage[];
  isGenerating: boolean;
}

export function MessageList({ messages, isGenerating }: MessageListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) {
      return;
    }

    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return (
      <div
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden rounded-3xl border border-black/10 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-950/60"
      >
        <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center m-auto">Start a conversation to see streamed responses appear here in real time.</p>
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className="flex flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden rounded-3xl border border-black/10 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-950/60"
    >
      {messages.map((message, index) => (
        <MessageItem
          key={message.id}
          message={message}
          isStreaming={isGenerating && index === messages.length - 1 && message.role === "assistant"}
        />
      ))}
    </div>
  );
}
