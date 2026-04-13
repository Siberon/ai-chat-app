import { Router } from "express";

import { streamChatCompletion } from "../services/openaiChatService.js";
import type { ChatMessage, ChatRequestBody, ChatRole } from "../types/chat.js";
import { clampChatHistory } from "../utils/history.js";

const router = Router();
const ALLOWED_ROLES = new Set<ChatRole>(["user", "assistant"]);

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.role === "string" &&
    ALLOWED_ROLES.has(candidate.role as ChatRole) &&
    typeof candidate.content === "string"
  );
}

function parseChatRequestBody(value: unknown): ChatRequestBody {
  if (!value || typeof value !== "object") {
    throw new Error("Request body must be an object.");
  }

  const candidate = value as Record<string, unknown>;

  if (!Array.isArray(candidate.messages)) {
    throw new Error("`messages` must be an array.");
  }

  const messages = candidate.messages.filter(isChatMessage).map((message) => ({
    role: message.role,
    content: message.content.trim()
  }));

  if (messages.length !== candidate.messages.length) {
    throw new Error("Each message must include a valid role and string content.");
  }

  if (messages.some((message) => !message.content)) {
    throw new Error("Message content cannot be empty.");
  }

  return { messages };
}

router.post("/", async (req, res) => {
  let body: ChatRequestBody;

  try {
    body = parseChatRequestBody(req.body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request body.";
    res.status(400).json({ error: message });
    return;
  }

  const messages = clampChatHistory(body.messages);

  if (messages.length === 0) {
    res.status(400).json({ error: "At least one non-empty message is required." });
    return;
  }

  const abortController = new AbortController();

  req.on("aborted", () => {
    abortController.abort();
  });

  res.on("close", () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  try {
    for await (const token of streamChatCompletion(messages, abortController.signal)) {
      res.write(token);
    }

    res.end();
  } catch (error) {
    if (abortController.signal.aborted) {
      return;
    }

    console.error("Streaming chat request failed.", error);

    const safeMessage = "Failed to generate a response.";

    if (!res.headersSent) {
      res.status(500).json({ error: safeMessage });
      return;
    }

    if (!res.writableEnded) {
      res.write(`\n${safeMessage}`);
      res.end();
    }
  }
});

export { router as chatRouter };
