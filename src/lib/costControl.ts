// Cost control configuration.
// These settings will matter once we integrate a real multimodal AI API.

export const COST_CONFIG = {
  // Maximum number of conversation rounds sent as context to the API
  maxContextRounds: 4,

  // Screenshot compression (768px, JPEG 0.7 to balance quality and cost)
  screenshotMaxWidth: 768,
  screenshotQuality: 0.7,

  // Prevent duplicate requests
  debounceMs: 500,
} as const;

// Simple debounce timer
let lastSendTime = 0;

export function canSend(debounceMs: number = COST_CONFIG.debounceMs): boolean {
  const now = Date.now();
  if (now - lastSendTime < debounceMs) return false;
  lastSendTime = now;
  return true;
}
