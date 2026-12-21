import { COLOR_MODES, CHARSET_PRESETS } from '@/lib/types';
import type { AsciiSettings, ColorMode } from '@/lib/types';
import { formatBytes } from '@/lib/ascii';
import {
  Undo2,
  Circle,
  Download,
  Image as ImageIcon,
  Square,
  Play,
  Eye,
  EyeOff,
  X,
  FlipHorizontal2,
  CameraOff,
} from 'lucide-react';

interface ControlPanelProps {
  settings: AsciiSettings;
  onChange: (patch: Partial<AsciiSettings>) => void;
  onReset: () => void;
  meta: { name: string; duration: number; sizeBytes: number } | null;
  charCount: number;
  isPlaying: boolean;
  isWebcam?: boolean;
  onTogglePlay: () => void;
  onStopWebcam?: () => void;
  onNewVideo: () => void;
  onExportVideo: () => void;
  onExportPng: () => void;
  isRecording: boolean;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="control-label">{label}</span>
        <span className="font-mono text-xs text-terminal">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${fill}%` }}
      />
    </div>
  );
}

export function ControlPanel({
  settings,
  onChange,
  onReset,
  meta,
  charCount,
  isPlaying,
  isWebcam = false,
  onTogglePlay,
  onStopWebcam,
  onNewVideo,
  onExportVideo,
  onExportPng,
  isRecording,
}: ControlPanelProps) {
  return (
    <aside className="panel flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink-700/80 px-5 py-4">
        <h2 className="font-mono text-sm font-semibold text-zinc-100">
          Controls
        </h2>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:border-terminal/50 hover:text-terminal"
        >
          <Undo2 className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
        {/* Charset */}
        <section>
          <span className="control-label">Character set</span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CHARSET_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => onChange({ charset: p.charset })}
                className={`
                  rounded-lg border px-2.5 py-1 font-mono text-xs transition-all
                  ${settings.charset === p.charset
                    ? 'border-terminal/60 bg-terminal/10 text-terminal'
                    : 'border-ink-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'}
                `}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={settings.charset}
            onChange={(e) => onChange({ charset: e.target.value || ' ' })}
            spellCheck={false}
            className="mt-2 w-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 font-mono text-xs text-zinc-200 outline-none transition-colors focus:border-terminal/60"
          />
        </section>

        {/* Detail */}
        <Slider
          label="Detail (columns)"
          value={settings.columnCount}
          min={40}
          max={300}
          step={10}
          onChange={(v) => onChange({ columnCount: v })}
        />

        {/* Contrast */}
        <Slider
          label="Contrast"
          value={settings.contrast}
          min={0.5}
          max={3}
          step={0.1}
          onChange={(v) => onChange({ contrast: v })}
          format={(v) => `${v.toFixed(1)}x`}
        />

        {/* Color */}
        <section>
          <span className="control-label">Color</span>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {COLOR_MODES.map((m) => (
              <button
                key={m.value}
                onClick={() => onChange({ colorMode: m.value as ColorMode })}
                className={`
                  rounded-lg border px-2.5 py-1.5 text-xs transition-all
                  ${settings.colorMode === m.value
                    ? 'border-terminal/60 bg-terminal/10 text-terminal'
                    : 'border-ink-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'}
                `}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* Toggles */}
        <section className="space-y-2">
          <button
            onClick={() => onChange({ invert: !settings.invert })}
            className="flex w-full items-center justify-between rounded-lg border border-ink-700 px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-600"
          >
            Invert brightness
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${
                settings.invert ? 'bg-terminal' : 'bg-ink-700'
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-ink-950 transition-all ${
                  settings.invert ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </span>
          </button>
          <button
            onClick={() => onChange({ showOriginal: !settings.showOriginal })}
            className="flex w-full items-center justify-between rounded-lg border border-ink-700 px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-600"
          >
            {settings.showOriginal ? 'Showing original' : 'Showing ASCII'}
            {settings.showOriginal ? (
              <Eye className="h-4 w-4 text-terminal" />
            ) : (
              <EyeOff className="h-4 w-4 text-zinc-500" />
            )}
          </button>
          {isWebcam && (
            <button
              onClick={() => onChange({ mirror: !settings.mirror })}
              className="flex w-full items-center justify-between rounded-lg border border-ink-700 px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-600"
            >
              <span className="flex items-center gap-2">
                <FlipHorizontal2 className="h-4 w-4 text-zinc-500" />
                Mirror image
              </span>
              <span
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  settings.mirror ? 'bg-terminal' : 'bg-ink-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-ink-950 transition-all ${
                    settings.mirror ? 'left-[18px]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>
          )}
        </section>

        {/* File info */}
        {meta && (
          <section className="rounded-xl border border-ink-700/80 bg-ink-850/60 p-4">
            <p className="truncate text-sm font-medium text-zinc-200" title={meta.name}>
              {meta.name}
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px] text-zinc-500">
              <div className="flex justify-between">
                <dt>Length</dt>
                <dd className="text-zinc-300">{formatDurationShort(meta.duration)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Size</dt>
                <dd className="text-zinc-300">{formatBytes(meta.sizeBytes)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Chars</dt>
                <dd className="text-zinc-300">{charCount.toLocaleString()}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-2 border-t border-ink-700/80 px-5 py-4">
        {!isWebcam && (
          <button
            onClick={onTogglePlay}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-terminal px-4 py-2.5 text-sm font-semibold text-ink-950 transition-all hover:bg-terminal-bright hover:shadow-[0_0_24px_rgba(74,222,128,0.25)] active:scale-[0.98]"
          >
            {isPlaying ? (
              <>
                <Square className="h-4 w-4" /> Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Play
              </>
            )}
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onExportVideo}
            disabled={isRecording}
            className={`
              flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all
              ${isRecording
                ? 'border-red-500/50 bg-red-500/10 text-red-300'
                : 'border-ink-700 text-zinc-300 hover:border-terminal/50 hover:text-terminal'}
            `}
          >
            {isRecording ? (
              <>
                <Circle className="h-3 w-3 animate-pulse fill-current" /> Recording…
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" /> Export video
              </>
            )}
          </button>
          <button
            onClick={onExportPng}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-ink-700 px-3 py-2 text-xs font-medium text-zinc-300 transition-all hover:border-terminal/50 hover:text-terminal"
          >
            <ImageIcon className="h-3.5 w-3.5" /> Save frame
          </button>
        </div>
        <button
          onClick={onStopWebcam ?? onNewVideo}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
        >
          {onStopWebcam ? (
            <>
              <CameraOff className="h-3.5 w-3.5" /> Stop camera
            </>
          ) : (
            <>
              <X className="h-3.5 w-3.5" /> Choose another video
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

function formatDurationShort(s: number): string {
  if (!Number.isFinite(s)) return '—';
  return s >= 60
    ? `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`
    : `${s.toFixed(1)}s`;
}
