import { generateMockResponse, getRecentContext } from "./mockAI";
import type { ChatMessage } from "@/types/chat";

export type AIMode = "mock" | "api";

interface CallAIInput {
  mode: AIMode;
  userText: string;
  imageBase64: string | null;
  messages: ChatMessage[];
  maxContextRounds?: number;
}

export interface CallAIResult {
  reply: string;
  mode: "mock" | "api";
  error?: string;
  // API response metadata (populated in API mode)
  provider?: string;
  model?: string;
  visionUsed?: boolean;
}

interface ApiChatResponse {
  reply: string;
  mode: "api";
  provider?: string;
  model?: string;
  visionUsed?: boolean;
  error?: string;
}

// Mock response — uses Phase 1 mock logic, no network requests
export async function callMockAI(
  userText: string,
  imageBase64: string | null,
): Promise<string> {
  return generateMockResponse(userText, imageBase64);
}

// Real AI response — calls our own API route (which proxies to the model provider)
export async function callRealAI(
  userText: string,
  imageBase64: string | null,
  recentMessages: { role: "user" | "assistant"; content: string }[],
): Promise<ApiChatResponse> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userText,
      imageBase64: imageBase64 ?? undefined,
      recentMessages,
    }),
  });

  const data: ApiChatResponse = await res.json();

  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error ?? "AI 服务请求失败",
    );
  }

  return data;
}

// Unified dispatcher — picks mock or real based on mode
export async function callAI(input: CallAIInput): Promise<CallAIResult> {
  const { mode, userText, imageBase64, messages, maxContextRounds = 4 } = input;

  if (mode === "mock") {
    const reply = await callMockAI(userText, imageBase64);
    return { reply, mode: "mock" };
  }

  // API mode
  try {
    const context = getRecentContext(messages, maxContextRounds);
    const recentMessages = context.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const data = await callRealAI(userText, imageBase64, recentMessages);
    return {
      reply: data.reply,
      mode: "api",
      provider: data.provider,
      model: data.model,
      visionUsed: data.visionUsed,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "未知错误，请重试";
    return { reply: "", mode: "api", error: message };
  }
}
