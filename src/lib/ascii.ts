export function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function applyContrast(v: number, contrast: number): number {
  return clamp((v - 0.5) * contrast + 0.5, 0, 1);
}

export function mapToChar(v: number, ramp: string, invert: boolean): string {
  // v: 0 (black) .. 1 (white). Bright pixels pick chars from the end of the ramp.
  const n = ramp.length;
  const idx = clamp(Math.floor(v * n), 0, n - 1);
  const raw = ramp[idx];
  return invert ? ramp[n - 1 - idx] : raw;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
