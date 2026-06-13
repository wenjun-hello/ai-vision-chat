"use client";

import { useRef, useEffect } from "react";
import type { CameraState } from "@/types/chat";

interface Props {
  camera: CameraState;
  onCameraOn: () => void;
  onCameraOff: () => void;
}

export default function CameraPanel({ camera, onCameraOn, onCameraOff }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && camera.stream) {
      videoRef.current.srcObject = camera.stream;
    }
  }, [camera.stream]);

  return (
    <div className="flex flex-col gap-3 h-full">
      <h2 className="text-lg font-semibold text-gray-800">摄像头预览</h2>

      <div className="relative flex-1 bg-gray-900 rounded-xl overflow-hidden min-h-[300px] flex items-center justify-center">
        {camera.stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="text-center text-gray-400 p-4">
            <svg
              className="w-16 h-16 mx-auto mb-3 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">摄像头未开启</p>
            <p className="text-xs mt-1 opacity-60">点击下方按钮开启摄像头</p>
          </div>
        )}

        {camera.error && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4">
            <div className="bg-red-50 text-red-700 rounded-lg p-4 text-sm text-center max-w-xs">
              <p className="font-medium mb-1">摄像头错误</p>
              <p>{camera.error}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onCameraOn}
          disabled={camera.isOn}
          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-green-700 transition-colors text-sm font-medium"
        >
          开启摄像头
        </button>
        <button
          onClick={onCameraOff}
          disabled={!camera.isOn}
          className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-700 transition-colors text-sm font-medium"
        >
          关闭摄像头
        </button>
      </div>

      <div className="text-xs text-gray-500">
        状态：{camera.isOn ? "已开启" : "未开启"}
        {camera.error ? ` (${camera.error})` : ""}
      </div>
    </div>
  );
}
