export function exportFrameAsPng(canvas: HTMLCanvasElement): void {
  const link = document.createElement('a');
  link.download = `ascii-frame-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Records the canvas (with the video driving its frames) into a WebM file.
 * Must be called while the video is playing.
 */
export function startCanvasRecording(
  canvas: HTMLCanvasElement
): MediaRecorder | null {
  if (typeof canvas.captureStream !== 'function') return null;
  try {
    const stream = canvas.captureStream(30);
    const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(
      (m) => MediaRecorder.isTypeSupported(m)
    );
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.start(200);
    (recorder as MediaRecorder & { _chunks: Blob[] })._chunks = chunks;
    return recorder;
  } catch {
    return null;
  }
}

export function stopCanvasRecording(recorder: MediaRecorder): void {
  const chunks = (recorder as MediaRecorder & { _chunks?: Blob[] })._chunks ?? [];
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `ascii-video-${Date.now()}.webm`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  recorder.stop();
}
