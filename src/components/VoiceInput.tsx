"use client";

import { useState, useEffect } from "react";
import {
  isSpeechRecognitionSupported,
  createSpeechRecognition,
} from "@/lib/speechUtils";

interface Props {
  transcript: string;
  isListening: boolean;
  onTranscriptChange: (text: string) => void;
  onListeningChange: (listening: boolean) => void;
  onSend: () => void;
  disabled: boolean;
}

export default function VoiceInput({
  transcript,
  isListening,
  onTranscriptChange,
  onListeningChange,
  onSend,
  disabled,
}: Props) {
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [mounted, setMounted] = useState(false);

  // Detect client-side mount to avoid hydration mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const speechSupported = isSpeechRecognitionSupported();

  const startListening = () => {
    const rec = createSpeechRecognition();
    if (!rec) return;

    rec.onresult = (event: SpeechRecognitionEvent) => {
      const last = event.results[event.results.length - 1];
      if (last.isFinal) {
        const text = last[0].transcript;
        onTranscriptChange(transcript ? transcript + " " + text : text);
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      onListeningChange(false);
    };

    rec.onend = () => {
      onListeningChange(false);
      setRecognition(null);
    };

    rec.start();
    setRecognition(rec);
    onListeningChange(true);
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
      setRecognition(null);
    }
    onListeningChange(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !disabled && transcript.trim()) {
              onSend();
            }
          }}
          placeholder="说说你想问什么，或直接输入..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={disabled}
        />

        {/* Mounted: show the real UI. Unmounted (SSR): show a disabled placeholder button */}
        {mounted ? (
          <>
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={!speechSupported || disabled}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                isListening
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              } disabled:opacity-40 disabled:cursor-not-allowed ${
                speechSupported ? "" : "hidden"
              }`}
            >
              <span className="text-lg">{isListening ? "⏹" : "🎤"}</span>
              <span className="hidden sm:inline">
                {isListening ? "停止识别" : "开始说话"}
              </span>
            </button>

            {!speechSupported && (
              <div className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg max-w-[140px]">
                浏览器不支持语音识别，请手动输入
              </div>
            )}
          </>
        ) : (
          <button
            disabled
            className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-300 text-white flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="text-lg">🎤</span>
            <span className="hidden sm:inline">开始说话</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span
          className={`inline-block w-2 h-2 rounded-full ${
            isListening ? "bg-red-500 animate-pulse" : "bg-gray-300"
          }`}
        />
        麦克风：{isListening ? "识别中..." : !mounted ? "检测中..." : speechSupported ? "待机" : "不支持"}
      </div>
    </div>
  );
}
