"use client";

import type { AIMode } from "@/lib/aiClient";

interface Props {
  autoSpeak: boolean;
  onAutoSpeakToggle: () => void;
  isGenerating: boolean;
  mode: AIMode;
  onModeToggle: () => void;
  apiError: string | null;
  lastApiMeta: {
    provider?: string;
    model?: string;
    visionUsed?: boolean;
  };
}

export default function ControlPanel({
  autoSpeak,
  onAutoSpeakToggle,
  isGenerating,
  mode,
  onModeToggle,
  apiError,
  lastApiMeta,
}: Props) {
  const { provider, model, visionUsed } = lastApiMeta;
  const providerLabel =
    provider === "qwen" ? "阿里云通义千问" : provider === "deepseek" ? "DeepSeek" : provider === "openai" ? "OpenAI" : provider;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        {/* Mode toggle */}
        <button
          onClick={onModeToggle}
          disabled={isGenerating}
          className={`px-4 py-1.5 rounded-full font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed border ${
            mode === "mock"
              ? "bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100"
              : "bg-green-50 border-green-300 text-green-700 hover:bg-green-100"
          }`}
        >
          {mode === "mock" ? "Mock 模式 (无 API 消耗)" : "API 模式 (真实模型)"}
          <span className="ml-1 text-[10px] opacity-60">点击切换</span>
        </button>

        {/* Auto speak toggle */}
        <div className="flex items-center gap-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={onAutoSpeakToggle}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
          </label>
          <span className="text-gray-600">自动朗读</span>
        </div>

        {/* Generating indicator */}
        {isGenerating && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-blue-700 font-medium">
              AI 正在观察画面并思考……
            </span>
          </div>
        )}
      </div>

      {/* Provider info — shown when API mode is active and we have metadata */}
      {mode === "api" && provider && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
          <span className="px-2 py-0.5 bg-gray-100 rounded-full">
            Provider: {providerLabel ?? provider}
          </span>
          {model && (
            <span className="px-2 py-0.5 bg-gray-100 rounded-full">
              Model: {model}
            </span>
          )}
          {visionUsed !== undefined && (
            <span
              className={`px-2 py-0.5 rounded-full ${
                visionUsed
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-gray-50 text-gray-500 border border-gray-200"
              }`}
            >
              {visionUsed
                ? "已使用摄像头截图进行视觉分析"
                : "本次未使用视觉输入"}
            </span>
          )}
        </div>
      )}

      {/* Error banner */}
      {apiError && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          <span className="font-medium shrink-0">API 错误：</span>
          <span className="flex-1">{apiError}</span>
        </div>
      )}
    </div>
  );
}
