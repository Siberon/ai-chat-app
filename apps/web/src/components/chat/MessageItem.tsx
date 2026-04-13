"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type { ChatMessage } from "../../lib/chat/types";

interface MessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export function MessageItem({ message, isStreaming = false }: MessageItemProps) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === "assistant";
  const bubbleClassName = useMemo(
    () =>
      isAssistant
        ? "self-start bg-white text-neutral-900 shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:text-neutral-100 dark:ring-white/10"
        : "self-end bg-neutral-900 text-white dark:bg-neutral-200 dark:text-neutral-900",
    [isAssistant]
  );

  async function handleCopy() {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  }

  return (
    <article className={`flex w-full flex-col gap-2 ${isAssistant ? "items-start" : "items-end"}`}>
      <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-7 ${bubbleClassName}`}>
        {message.content ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
              ul: ({ children }) => <ul className="mb-3 list-disc pl-5 last:mb-0">{children}</ul>,
              ol: ({ children }) => <ol className="mb-3 list-decimal pl-5 last:mb-0">{children}</ol>,
              li: ({ children }) => <li className="mb-1 last:mb-0">{children}</li>,
              code: ({ children }) => (
                <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/10">
                  {children}
                </code>
              ),
              pre: ({ children }) => (
                <pre className="mb-3 overflow-x-auto rounded-2xl bg-neutral-950 p-4 text-neutral-100 last:mb-0">
                  {children}
                </pre>
              )
            }}
          >
            {message.content}
          </ReactMarkdown>
        ) : (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-current" />
          </div>
        )}
      </div>
      {isAssistant && message.content ? (
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-full px-3 py-1 text-xs text-neutral-500 transition hover:bg-black/5 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
        >
          {copied ? "Copied" : isStreaming ? "Copy partial response" : "Copy"}
        </button>
      ) : null}
    </article>
  );
}
