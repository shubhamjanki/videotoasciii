import { useEffect, useRef } from 'react';
import { luminance, applyContrast, mapToChar } from '../lib/ascii';
import type { AsciiSettings } from '../lib/types';

interface UseAsciiRendererArgs {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  settings: AsciiSettings;
  active: boolean;
  onCharCountChange?: (count: number) => void;
}

/**
 * Samples the video element on every animation frame and paints the
 * luminance-sampled ASCII representation onto the canvas.
 */
export function useAsciiRenderer({
  videoRef,
  canvasRef,
  settings,
  active,
  onCharCountChange,
}: UseAsciiRendererArgs): void {
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const lastCountRef = useRef(-1);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;

    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    const render = () => {
      raf = requestAnimationFrame(render);

      const s = settingsRef.current;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;

      const fontPx = 12;
      const cellW = fontPx * 0.62;
      const cellH = fontPx;

      const cols = Math.max(10, Math.min(400, s.columnCount));
      const rows = Math.max(1, Math.round((cols * vh / vw) * (cellW / cellH)));

      const sw = Math.max(1, Math.floor(vw / cols));
      const sh = Math.max(1, Math.floor(vh / rows));
      const sampleW = sw * cols;
      const sampleH = sh * rows;

      if (sampleCanvas.width !== sampleW || sampleCanvas.height !== sampleH) {
        sampleCanvas.width = sampleW;
        sampleCanvas.height = sampleH;
      }

      if (sampleCtx) {
        sampleCtx.save();
        if (s.mirror) {
          sampleCtx.translate(sampleW, 0);
          sampleCtx.scale(-1, 1);
        }
        sampleCtx.drawImage(video, 0, 0, sampleW, sampleH);
        sampleCtx.restore();
      }

      const targetW = Math.ceil(cols * cellW);
      const targetH = Math.ceil(rows * cellH);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        if (onCharCountChange && cols * rows !== lastCountRef.current) {
          lastCountRef.current = cols * rows;
          onCharCountChange(cols * rows);
        }
      }

      // Background: near-black for terminal modes, white when using video colors on light footage is
      // unnecessary — keep dark for all modes so glow reads well.
      ctx.fillStyle = '#0a0c0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (s.showOriginal) {
        // Draw the raw video frame instead of characters.
        ctx.save();
        if (s.mirror) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        return;
      }

      ctx.font = `500 ${fontPx}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';

      let data: ImageData | null = null;
      if (sampleCtx) {
        try {
          data = sampleCtx.getImageData(0, 0, sampleW, sampleH);
        } catch {
          return;
        }
      }
      if (!data) return;
      const px = data.data;

      let fillStyle = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Average the sample block for this cell.
          let sum = 0;
          let rSum = 0, gSum = 0, bSum = 0;
          const x0 = c * sw;
          const y0 = r * sh;
          for (let y = y0; y < y0 + sh; y++) {
            const rowOff = y * sampleW;
            for (let x = x0; x < x0 + sw; x++) {
              const i = (rowOff + x) * 4;
              rSum += px[i];
              gSum += px[i + 1];
              bSum += px[i + 2];
              sum += luminance(px[i], px[i + 1], px[i + 2]);
            }
          }
          const n = sw * sh;
          const l = applyContrast(sum / n, s.contrast);
          const ch = mapToChar(l, s.charset, s.invert);
          if (ch === ' ') continue;

          const vx = px[((y0 + (sh >> 1)) * sampleW + (x0 + (sw >> 1))) * 4];

          switch (s.colorMode) {
            case 'green':
              fillStyle = `rgba(74, 222, 128, ${0.35 + l * 0.65})`;
              break;
            case 'amber':
              fillStyle = `rgba(251, 191, 36, ${0.35 + l * 0.65})`;
              break;
            case 'white':
              fillStyle = `rgba(235, 235, 235, ${0.3 + l * 0.7})`;
              break;
            case 'source':
              fillStyle = `rgb(${vx}, ${px[((y0 + (sh >> 1)) * sampleW + (x0 + (sw >> 1))) * 4 + 1]}, ${px[((y0 + (sh >> 1)) * sampleW + (x0 + (sw >> 1))) * 4 + 2]})`;
              break;
          }
          ctx.fillStyle = fillStyle;
          ctx.fillText(ch, c * cellW, r * cellH);
        }
      }
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [videoRef, canvasRef, active, onCharCountChange]);
}
