import { useCallback, useEffect, useRef, useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { ControlPanel } from './components/ControlPanel';
import { useAsciiRenderer } from './hooks/useAsciiRenderer';
import { useWebcam } from './hooks/useWebcam';
import { exportFrameAsPng, startCanvasRecording, stopCanvasRecording } from './lib/export';
import { DEFAULT_SETTINGS } from './lib/types';
import type { AsciiSettings, VideoMeta } from './lib/types';
import { Terminal, Gauge, Clock, Camera, CameraOff } from 'lucide-react';

export function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AsciiSettings>(DEFAULT_SETTINGS);
  const [charCount, setCharCount] = useState(0);
  const [fps, setFps] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const framesRef = useRef(0);
  const fpsTimeRef = useRef(0);
  const webcam = useWebcam();
  const isWebcam = webcam.status === 'live';

  useAsciiRenderer({
    videoRef,
    canvasRef,
    settings,
    active: src !== null || isWebcam,
    onCharCountChange: setCharCount,
  });

  const handleFileSelected = useCallback((file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('That file is not a video. Please choose a video file.');
      return;
    }
    webcam.stop();
    setError(null);
    setSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    setMeta({
      name: file.name,
      duration: 0,
      width: 0,
      height: 0,
      sizeBytes: file.size,
    });
    setSettings((s) => ({ ...DEFAULT_SETTINGS, charset: s.charset, colorMode: s.colorMode }));
  }, [webcam]);

  const handleStartWebcam = useCallback(async () => {
    setError(null);
    setSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setMeta(null);
    setProgress(0);
    await webcam.start();
  }, [webcam]);

  // Attach or detach the camera stream from the player element.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isWebcam) {
      v.srcObject = webcam.streamRef.current;
      v.play().catch(() => {});
    } else {
      v.srcObject = null;
    }
  }, [isWebcam, src, webcam.streamRef]);

  const patchSettings = useCallback((patch: Partial<AsciiSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const handleNewVideo = useCallback(() => {
    webcam.stop();
    recorderRef.current = null;
    setIsRecording(false);
    setSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setMeta(null);
    setIsPlaying(false);
    setProgress(0);
  }, [webcam]);

  // FPS counter + progress via rAF polling
  useEffect(() => {
    if (!src) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      framesRef.current += 1;
      const now = performance.now();
      if (now - fpsTimeRef.current >= 1000) {
        setFps(Math.round((framesRef.current * 1000) / (now - fpsTimeRef.current)));
        framesRef.current = 0;
        fpsTimeRef.current = now;
      }
      const v = videoRef.current;
      if (v && v.duration) setProgress(v.currentTime / v.duration);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [src]);

  const handleLoadedMetadata = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setMeta((m) =>
      m ? { ...m, duration: v.duration, width: v.videoWidth, height: v.videoHeight } : m
    );
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, []);

  const handleExportVideo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isRecording) {
      const rec = recorderRef.current;
      if (rec) stopCanvasRecording(rec);
      recorderRef.current = null;
      setIsRecording(false);
      if (videoRef.current) videoRef.current.loop = true;
      return;
    }
    const rec = startCanvasRecording(canvas);
    if (!rec) {
      setError('Video export is not supported in this browser. Try saving a frame instead.');
      return;
    }
    setError(null);
    recorderRef.current = rec;
    setIsRecording(true);
    const v = videoRef.current;
    if (v && !isWebcam) {
      v.loop = false;
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    // Auto-stop when the video ends (file mode only)
    const onEnded = () => {
      if (recorderRef.current === rec) {
        stopCanvasRecording(rec);
        recorderRef.current = null;
        setIsRecording(false);
      }
      if (v) v.loop = true;
      v?.removeEventListener('ended', onEnded);
    };
    if (!isWebcam) v?.addEventListener('ended', onEnded);
  }, [isRecording, isWebcam]);

  const handleExportPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) exportFrameAsPng(canvas);
  }, []);

  if (!src && !isWebcam) {
    return (
      <div className="min-h-screen">
        <Header />
        <UploadZone
          onFileSelected={handleFileSelected}
          onWebcamClick={handleStartWebcam}
          webcamStarting={webcam.status === 'starting'}
          error={error ?? webcam.error}
        />
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 lg:flex-row">
        {/* Player */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {isWebcam && (
            <div className="flex items-center gap-2 rounded-xl border border-terminal/30 bg-terminal/5 px-4 py-2">
              <Camera className="h-4 w-4 text-terminal" />
              <span className="font-mono text-xs text-terminal">Webcam is live — everything stays on this device</span>
            </div>
          )}
          <div className="scanlines panel relative flex-1 overflow-hidden">
            <div className="flex items-center justify-center p-2 sm:p-4">
              <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 h-full w-full object-contain"
                />
                <video
                  ref={videoRef}
                  src={src ?? undefined}
                  className="absolute inset-0 h-full w-full object-contain opacity-0"
                  style={{ pointerEvents: 'none' }}
                  loop={src !== null}
                  playsInline
                  muted={isWebcam}
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                />
                {!isPlaying && (
                  <button
                    onClick={togglePlay}
                    className="absolute inset-0 flex items-center justify-center bg-ink-950/60 transition-colors hover:bg-ink-950/40"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-terminal/50 bg-ink-900/80 font-mono text-xs text-terminal shadow-[0_0_40px_rgba(74,222,128,0.2)]">
                      PLAY
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Seek bar */}
          <div className="panel flex items-center gap-3 px-4 py-3">
            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(progress * 1000)}
              onChange={(e) => {
                const v = videoRef.current;
                if (v && v.duration) v.currentTime = (Number(e.target.value) / 1000) * v.duration;
              }}
              className="flex-1"
              style={{ ['--fill' as string]: `${progress * 100}%` }}
            />
            <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-zinc-500">
              <span className="flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5" /> {fps} fps
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {Math.round(progress * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full shrink-0 lg:w-80">
          <ControlPanel
            settings={settings}
            onChange={patchSettings}
            onReset={resetSettings}
            meta={meta}
            charCount={charCount}
            isPlaying={isPlaying}
            isWebcam={isWebcam}
            onTogglePlay={togglePlay}
            onStopWebcam={isWebcam ? handleNewVideo : undefined}
            onNewVideo={handleNewVideo}
            onExportVideo={handleExportVideo}
            onExportPng={handleExportPng}
            isRecording={isRecording}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-ink-700/60 bg-ink-900/60 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-terminal/40 bg-terminal/10">
            <Terminal className="h-5 w-5 text-terminal" />
          </div>
          <div>
            <h1 className="font-mono text-sm font-bold tracking-wide text-zinc-100">
              ASCII&nbsp;VIDEO
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              video-to-ascii in your browser
            </p>
          </div>
        </div>
        <span className="hidden rounded-full border border-ink-700 px-3 py-1 font-mono text-[10px] text-zinc-500 sm:block">
          100% local — nothing is uploaded
        </span>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-700/60 py-4">
      <p className="text-center font-mono text-[11px] text-zinc-600">
        Inspired by joelibaceta/video-to-ascii · built for the browser
      </p>
    </footer>
  );
}
