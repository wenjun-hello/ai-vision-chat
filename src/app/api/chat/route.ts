import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `你是一个 AI 视觉对话助手。用户会通过摄像头提供当前画面，并通过语音或文字提出问题。请结合画面内容和用户问题进行回答。回答要自然、简洁、具体。如果画面信息不足，请明确说明你无法从当前画面确认，不要编造细节。`;

const MAX_CONTEXT_ROUNDS = 4;

interface ChatRequestBody {
  userText: string;
  imageBase64?: string;
  recentMessages: { role: "user" | "assistant"; content: string }[];
}

// Ensure the base64 string has a data URL prefix.
// captureFrame already returns "data:image/jpeg;base64,...", but this
// handles edge cases where a raw base64 string is passed.
function ensureImagePrefix(raw: string): string {
  if (raw.startsWith("data:")) return raw;
  return `data:image/jpeg;base64,${raw}`;
}

function isImageNotSupportedError(errorMessage: string): boolean {
  return (
    errorMessage.includes("image_url") ||
    errorMessage.includes("unknown variant") ||
    errorMessage.includes("expected `text`")
  );
}

async function callProvider(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: Array<Record<string, unknown>>,
): Promise<{ reply: string }> {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage =
      (errorData as { error?: { message?: string } })?.error?.message ||
      `AI 服务返回错误 (HTTP ${response.status})`;

    if (isImageNotSupportedError(errorMessage)) {
      throw new ImageNotSupportedError(errorMessage);
    }

    throw new Error(errorMessage);
  }

  const data = await response.json();
  const reply: string = data.choices?.[0]?.message?.content || "";
  return { reply };
}

class ImageNotSupportedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageNotSupportedError";
  }
}

function buildMessages(
  userText: string,
  imageBase64: string | undefined,
  recentMessages: { role: "user" | "assistant"; content: string }[],
): Array<Record<string, unknown>> {
  const messages: Array<Record<string, unknown>> = [
    { role: "system", content: SYSTEM_PROMPT },
  ];

  const contextMessages = recentMessages.slice(-(MAX_CONTEXT_ROUNDS * 2));
  for (const msg of contextMessages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  if (imageBase64) {
    const imageUrl = ensureImagePrefix(imageBase64);
    messages.push({
      role: "user",
      content: [
        { type: "text", text: userText.trim() },
        {
          type: "image_url",
          image_url: { url: imageUrl },
        },
      ],
    });
  } else {
    messages.push({ role: "user", content: userText.trim() });
  }

  return messages;
}

export async function POST(request: NextRequest) {
  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const { userText, imageBase64, recentMessages } = body;

  if (!userText || !userText.trim()) {
    return NextResponse.json({ error: "用户问题不能为空" }, { status: 400 });
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    return NextResponse.json(
      {
        error:
          "当前未配置 AI_API_KEY，请使用 Mock 模式或在 .env.local 中配置 API Key。",
      },
      { status: 503 },
    );
  }

  const provider = process.env.AI_PROVIDER || "openai";
  const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  const messages = buildMessages(userText, imageBase64, recentMessages);
  const visionUsed = !!imageBase64;

  try {
    const result = await callProvider(baseUrl, apiKey, model, messages);
    return NextResponse.json({
      reply: result.reply,
      mode: "api",
      provider,
      model,
      visionUsed,
    });
  } catch (err) {
    // Model doesn't support images — retry without the image
    if (err instanceof ImageNotSupportedError && imageBase64) {
      try {
        const fallbackText = `[注意：当前模型不支持视觉输入，以下回答仅基于文字内容]\n\n${userText.trim()}`;
        const textOnlyMessages = buildMessages(
          fallbackText,
          undefined,
          recentMessages,
        );
        const result = await callProvider(
          baseUrl,
          apiKey,
          model,
          textOnlyMessages,
        );
        return NextResponse.json({
          reply: result.reply,
          mode: "api",
          provider,
          model,
          visionUsed: false,
        });
      } catch (retryErr) {
        const message =
          retryErr instanceof Error ? retryErr.message : "请求失败";
        return NextResponse.json(
          { error: `请求 AI 服务失败：${message}` },
          { status: 502 },
        );
      }
    }

    const message =
      err instanceof Error ? err.message : "网络请求失败";
    return NextResponse.json(
      { error: `请求 AI 服务失败：${message}` },
      { status: 502 },
    );
  }
}
