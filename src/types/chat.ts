export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  screenshot?: string; // base64 data URL of the captured frame
  timestamp: number;
  // API response metadata (only on assistant messages from real API)
  provider?: string;
  model?: string;
  visionUsed?: boolean;
}

export interface CameraState {
  isOn: boolean;
  stream: MediaStream | null;
  error: string | null;
}

export interface VoiceState {
  isListening: boolean;
  transcript: string;
  isSupported: boolean;
  error: string | null;
}

export interface AppStatus {
  cameraStatus: "off" | "on" | "error" | "denied";
  micStatus: "idle" | "listening" | "error" | "unsupported";
  mockMode: boolean;
  isGenerating: boolean;
}
