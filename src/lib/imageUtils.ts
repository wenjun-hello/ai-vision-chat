// Capture a frame from a video element and return as a compressed base64 data URL.
// Compression reduces image size to control API costs in production.

export function captureFrame(
  videoElement: HTMLVideoElement,
  maxWidth: number = 640,
  quality: number = 0.6,
): string | null {
  if (!videoElement || videoElement.readyState < 2) {
    return null;
  }

  const canvas = document.createElement("canvas");
  const aspectRatio = videoElement.videoHeight / videoElement.videoWidth;
  const width = Math.min(videoElement.videoWidth, maxWidth);
  const height = Math.round(width * aspectRatio);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(videoElement, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}
