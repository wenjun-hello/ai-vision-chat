// Speech recognition (STT) and synthesis (TTS) utilities using Web Speech API.
// All functions guard against SSR by checking for window availability.

const isBrowser = typeof window !== "undefined";

export function isSpeechRecognitionSupported(): boolean {
  if (!isBrowser) return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognition(): SpeechRecognition | null {
  if (!isBrowser) return null;
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "zh-CN";
  return recognition;
}

export function isSpeechSynthesisSupported(): boolean {
  if (!isBrowser) return false;
  return !!window.speechSynthesis;
}

export function speakText(text: string, lang: string = "zh-CN"): void {
  if (!isBrowser || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}
