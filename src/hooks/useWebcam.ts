import { useCallback, useEffect, useRef, useState } from 'react';

type WebcamStatus = 'idle' | 'starting' | 'live' | 'error';

export function useWebcam() {
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<WebcamStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStatus('idle');
    setError(null);
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    setStatus('starting');
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setStatus('live');
      return true;
    } catch (e) {
      const msg =
        e instanceof DOMException && e.name === 'NotAllowedError'
          ? 'Camera access was denied. Allow it in your browser and try again.'
          : e instanceof DOMException && e.name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : 'Could not start the camera. It may be in use by another app.';
      setError(msg);
      setStatus('error');
      return false;
    }
  }, []);

  // Release the camera if the component unmounts while live.
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  return { status, error, streamRef, start, stop };
}
