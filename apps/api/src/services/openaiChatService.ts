import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

import { env } from "../config/env.js";
import type { ChatMessage } from "../types/chat.js";

function toOpenAiMessages(messages: ChatMessage[]): ChatCompletionMessageParam[] {
  return messages.map((message) => ({
    role: message.role,
    content: message.content
  }));
}

function getLastUserMessage(messages: ChatMessage[]): string {
  return [...messages].reverse().find((message) => message.role === "user")?.content ?? "there";
}

async function* streamMockChatCompletion(
  messages: ChatMessage[],
  signal?: AbortSignal
): AsyncGenerator<string, void, undefined> {
  const lastUserMessage = getLastUserMessage(messages);
  const mockedChunks = [
    `Hi! You said: "${lastUserMessage}". `,
    "This is a mocked streaming response ",
    "from the backend so you can test the UI ",
    "without configuring OpenAI yet."
  ];

  for (const chunk of mockedChunks) {
    if (signal?.aborted) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    yield chunk;
  }
}

function getOpenAiClient(): OpenAI {
  if (!env.openAiApiKey) {
    throw new Error("OPENAI_API_KEY is required when CHAT_PROVIDER=openai.");
  }

  return new OpenAI({
    apiKey: env.openAiApiKey
  });
}

async function* streamOpenAiChatCompletion(
  messages: ChatMessage[],
  signal?: AbortSignal
): AsyncGenerator<string, void, undefined> {
  const client = getOpenAiClient();
  const stream = await client.chat.completions.create(
    {
      model: env.openAiModel,
      stream: true,
      messages: toOpenAiMessages(messages)
    },
    {
      signal
    }
  );

  for await (const chunk of stream) {
    if (signal?.aborted) {
      return;
    }

    const token = chunk.choices[0]?.delta?.content;

    if (token) {
      yield token;
    }
  }
}

export async function* streamChatCompletion(
  messages: ChatMessage[],
  signal?: AbortSignal
): AsyncGenerator<string, void, undefined> {
  if (env.chatProvider === "mock") {
    yield* streamMockChatCompletion(messages, signal);
    return;
  }

  yield* streamOpenAiChatCompletion(messages, signal);
}
