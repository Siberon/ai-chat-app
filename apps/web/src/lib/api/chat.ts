import type { ChatRequestMessage } from "../chat/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function createChatStream(
  messages: ChatRequestMessage[]
): Promise<ReadableStream<Uint8Array>> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ messages })
  });

  if (!response.ok) {
    let errorMessage = "The assistant could not generate a response.";

    try {
      const payload = (await response.json()) as { error?: string };
      errorMessage = payload.error || errorMessage;
    } catch {
      // Ignore JSON parsing errors for plain-text responses.
    }

    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error("Streaming is not available in this browser.");
  }

  return response.body;
}
