import { useCallback, useRef, useState } from 'react';
import { Film, UploadCloud, AlertCircle, Camera } from 'lucide-react';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  onWebcamClick: () => void;
  webcamStarting: boolean;
  error?: string | null;
}

export function UploadZone({ onFileSelected, onWebcamClick, webcamStarting, error }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (files && files.length > 0) onFileSelected(files[0]);
    },
    [onFileSelected]
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`
          group relative flex cursor-pointer flex-col items-center justify-center
          rounded-3xl border-2 border-dashed px-8 py-20 text-center transition-all duration-200
          ${dragging
            ? 'border-terminal bg-terminal/5 scale-[1.01]'
            : 'border-ink-700 bg-ink-900/60 hover:border-terminal/60 hover:bg-ink-900'}
        `}
      >
        <div
          className={`
          mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-ink-700 bg-ink-850
          transition-all duration-200 group-hover:border-terminal/50 group-hover:shadow-[0_0_30px_rgba(74,222,128,0.15)]
        `}
        >
          {dragging ? (
            <Film className="h-7 w-7 text-terminal" />
          ) : (
            <UploadCloud className="h-7 w-7 text-zinc-400 transition-colors group-hover:text-terminal" />
          )}
        </div>
        <p className="text-lg font-semibold text-zinc-100">
          {dragging ? 'Drop it here' : 'Drop a video file'}
        </p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
          or click to browse — MP4, WebM, MOV and more. Your video never leaves
          this device.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          onClick={onWebcamClick}
          disabled={webcamStarting}
          className="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-all hover:border-terminal/50 hover:text-terminal disabled:opacity-60"
        >
          <Camera className="h-4 w-4" />
          {webcamStarting ? 'Starting camera…' : 'Or use your webcam live'}
        </button>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Live ASCII render', desc: 'Watch every frame convert in real time' },
          { title: 'Tune the look', desc: 'Charset, detail, colors and contrast' },
          { title: 'Export', desc: 'Save as WebM video or PNG still' },
        ].map((f) => (
          <div key={f.title} className="panel p-4">
            <p className="font-mono text-xs text-terminal">{f.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
