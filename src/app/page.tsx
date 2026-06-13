"use client";

import { useState, useCallback, useEffect } from "react";
import CameraPanel from "@/components/CameraPanel";
import VoiceInput from "@/components/VoiceInput";
import ChatPanel from "@/components/ChatPanel";
import ControlPanel from "@/components/ControlPanel";
import { captureFrame } from "@/lib/imageUtils";
import { callAI, type AIMode } from "@/lib/aiClient";
import {
  isSpeechSynthesisSupported,
  speakText,
} from "@/lib/speechUtils";
import { canSend, COST_CONFIG } from "@/lib/costControl";
import type { ChatMessage, CameraState } from "@/types/chat";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [camera, setCamera] = useState<CameraState>({
    isOn: false,
    stream: null,
    error: null,
  });
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState<AIMode>("mock");
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastApiMeta, setLastApiMeta] = useState<{
    provider?: string;
    model?: string;
    visionUsed?: boolean;
  }>({});
  const [mounted, setMounted] = useState(false);

  // Detect client-side mount to avoid hydration mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Use mounted to defer browser-API-dependent values until after hydration
  const ttsSupported = mounted ? isSpeechSynthesisSupported() : false;

  // Camera controls
  const handleCameraOn = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 768, height: 576, facingMode: "environment" },
        audio: false,
      });
      setCamera({ isOn: true, stream, error: null });
    } catch (err: unknown) {
      const message =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "摄像头权限被拒绝，请在浏览器设置中允许访问摄像头"
          : "无法打开摄像头，请检查设备连接";
      setCamera((prev) => ({ ...prev, error: message }));
    }
  }, []);

  const handleCameraOff = useCallback(() => {
    camera.stream?.getTracks().forEach((track) => track.stop());
    setCamera({ isOn: false, stream: null, error: null });
  }, [camera.stream]);

  // Toggle mode
  const handleModeToggle = useCallback(() => {
    setMode((prev) => (prev === "mock" ? "api" : "mock"));
    setApiError(null);
  }, []);

  // Submit question
  const handleSend = useCallback(async () => {
    const question = transcript.trim();
    if (!question || !canSend()) return;

    setApiError(null);
    setIsGenerating(true);
    const savedQuestion = question;

    const videoEl = document.querySelector("video");
    let screenshot: string | null = null;

    if (camera.isOn && videoEl) {
      screenshot = captureFrame(
        videoEl,
        COST_CONFIG.screenshotMaxWidth,
        COST_CONFIG.screenshotQuality,
      );
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: savedQuestion,
      screenshot: screenshot ?? undefined,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);

    const result = await callAI({
      mode,
      userText: savedQuestion,
      imageBase64: screenshot,
      messages,
      maxContextRounds: COST_CONFIG.maxContextRounds,
    });

    if (result.error) {
      setApiError(result.error);
      setTranscript(savedQuestion);
      setIsGenerating(false);
      return;
    }

    setTranscript("");

    // Track API metadata for display
    const meta = {
      provider: result.provider,
      model: result.model,
      visionUsed: result.visionUsed,
    };
    setLastApiMeta(meta);

    const aiMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: result.reply,
      timestamp: Date.now(),
      provider: result.provider,
      model: result.model,
      visionUsed: result.visionUsed,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsGenerating(false);

    if (autoSpeak) {
      speakText(result.reply);
    }
  }, [transcript, camera.isOn, autoSpeak, mode, messages]);

  const handleSpeakLast = useCallback(() => {
    const lastAi = [...messages].reverse().find((m) => m.role === "assistant");
    if (lastAi) {
      speakText(lastAi.content);
    }
  }, [messages]);

  const handleClear = useCallback(() => {
    setMessages([]);
    setApiError(null);
    setLastApiMeta({});
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">AI 视觉对话助手</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          基于摄像头画面的智能对话系统
        </p>
      </header>

      <div className="max-w-7xl mx-auto p-4">
        {/* Status bar */}
        <div className="mb-4">
          <ControlPanel
            autoSpeak={autoSpeak}
            onAutoSpeakToggle={() => setAutoSpeak((v) => !v)}
            isGenerating={isGenerating}
            mode={mode}
            onModeToggle={handleModeToggle}
            apiError={apiError}
            lastApiMeta={lastApiMeta}
          />
        </div>

        {/* Main content: left camera, right chat */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 min-h-[500px] flex flex-col">
            <CameraPanel
              camera={camera}
              onCameraOn={handleCameraOn}
              onCameraOff={handleCameraOff}
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 min-h-[500px] flex flex-col">
            <ChatPanel
              messages={messages}
              onClear={handleClear}
              onSpeakLast={handleSpeakLast}
              ttsSupported={ttsSupported}
            />
          </div>
        </div>

        {/* Input area */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <VoiceInput
            transcript={transcript}
            isListening={isListening}
            onTranscriptChange={setTranscript}
            onListeningChange={setIsListening}
            onSend={handleSend}
            disabled={isGenerating}
          />

          <div className="mt-3 flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={handleSend}
                disabled={isGenerating || !transcript.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                {isGenerating ? "生成中..." : "发送问题"}
              </button>
              <span
                className={`text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded self-center ${
                  mounted && !ttsSupported ? "" : "hidden"
                }`}
              >
                浏览器不支持语音播报
              </span>
            </div>
            <span className="text-xs text-gray-400">
              成本控制：仅保留最近 {COST_CONFIG.maxContextRounds} 轮对话 | 截图压缩至 {COST_CONFIG.screenshotMaxWidth}px
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
