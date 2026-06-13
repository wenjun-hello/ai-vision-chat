import type { ChatMessage } from "@/types/chat";

// Mock AI responses. In production, this would call a multimodal AI API.
// The response varies based on whether a camera screenshot is present.

const mockResponsesWithCamera = [
  "我已经看到了当前画面，并结合你的问题进行了分析。根据画面中的内容，这看起来是一个有趣的问题。让我进一步观察细节……",
  "我注意到了画面中的几个关键元素。结合你的提问，我认为可以从多个角度来解读。画面中呈现的内容与你关心的方向确实有联系。",
  "通过分析当前摄像头画面，我能看到你所指的场景。这个问题涉及到几个方面，让我逐一为你梳理。",
  "摄像头画面已经捕捉到了相关信息。我观察到画面中的布局和元素，结合你的问题，以下是我的分析和理解。",
  "感谢你让我看到这个画面。我已经将视觉信息与你的问题联系起来。从画面来看，有几个值得关注的细节。",
];

const mockResponsesWithoutCamera = [
  "当前没有摄像头画面，我将只根据你的文字问题回答。请描述更多细节，这样我可以更好地帮助你分析。",
  "因为没有开启摄像头，我暂时只能根据文字内容来理解你的问题。如果方便的话，可以开启摄像头让我看到更多信息。",
  "收到你的问题，目前没有视觉输入。建议开启摄像头以获得更全面的分析，不过我会先基于现有信息尽量回答。",
  "根据你的文字描述，我来进行分析。请注意，缺少视觉信息可能会影响分析的完整性。",
];

export async function generateMockResponse(
  userMessage: string,
  screenshot: string | null,
): Promise<string> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

  const pool = screenshot ? mockResponsesWithCamera : mockResponsesWithoutCamera;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

// Get recent messages for context (last N rounds = last 2N messages)
export function getRecentContext(
  messages: ChatMessage[],
  maxRounds: number = 4,
): ChatMessage[] {
  const maxMessages = maxRounds * 2;
  return messages.slice(-maxMessages);
}
