"use client";

import { useRef, useEffect, useState } from "react";
import type { ChatMessage } from "@/types/chat";

interface Props {
  messages: ChatMessage[];
  onClear: () => void;
  onSpeakLast: () => void;
  ttsSupported: boolean;
}

function VisionBadge({ msg }: { msg: ChatMessage }) {
  if (msg.role !== "assistant" || msg.visionUsed === undefined) return null;

  const providerLabel =
    msg.provider === "qwen"
      ? "通义千问"
      : msg.provider === "deepseek"
        ? "DeepSeek"
        : msg.provider === "openai"
          ? "OpenAI"
          : msg.provider;

  return (
    <div className="flex flex-wrap gap-1 mt-1.5">
      {msg.visionUsed ? (
        <span className="inline-block px-1.5 py-0.5 text-[10px] bg-green-100 text-green-700 rounded">
          视觉分析
        </span>
      ) : (
        <span className="inline-block px-1.5 py-0.5 text-[10px] bg-gray-100 text-gray-500 rounded">
          纯文本
        </span>
      )}
      {providerLabel && (
        <span className="inline-block px-1.5 py-0.5 text-[10px] bg-blue-50 text-blue-600 rounded">
          {providerLabel}
          {msg.model ? ` / ${msg.model}` : ""}
        </span>
      )}
    </div>
  );
}

export default function ChatPanel({
  messages,
  onClear,
  onSpeakLast,
  ttsSupported,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // Detect client-side mount to avoid hydration mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ttsSupported from props may differ between SSR and client.
  // Always render both buttons so DOM structure never changes.
  const speakDisabled = !mounted || !ttsSupported || messages.length === 0;
  const speakTitle = !mounted
    ? "正在检测语音播报能力..."
    : !ttsSupported
      ? "当前浏览器不支持语音播报"
      : messages.length === 0
        ? "暂无可朗读内容"
        : "朗读上一条回答";

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">对话记录</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onSpeakLast}
            disabled={speakDisabled}
            title={speakTitle}
            className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            朗读上一条
          </button>
          <button
            onClick={onClear}
            disabled={messages.length === 0}
            className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-red-600"
          >
            清空对话
          </button>
        </div>
      </div>

      <div className="flex-1 bg-gray-50 rounded-xl p-4 overflow-y-auto space-y-4 min-h-[300px]">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            <div className="text-center">
              <svg
                className="w-12 h-12 mx-auto mb-2 opacity-30"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p>还没有对话</p>
              <p className="text-xs mt-1 opacity-60">
                输入问题并发送，开始与 AI 对话
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-gray-200 text-gray-800"
                }`}
              >
                {msg.screenshot && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={msg.screenshot}
                    alt="截图"
                    className="w-full max-w-[200px] rounded-lg mb-2 border border-gray-200"
                  />
                )}
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <p
                    className={`text-xs mt-1 ${
                      msg.role === "user" ? "text-blue-200" : "text-gray-400"
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                  <VisionBadge msg={msg} />
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
