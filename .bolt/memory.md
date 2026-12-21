# Project memory

## Product intent & audience

- Browser-only tool inspired by `joelibaceta/video-to-ascii`: convert/play video as ASCII art, tweak appearance, export.
- All processing client-side (canvas + hidden `<video>` sampling); no server upload — privacy is a selling point.
- Target users: general web visitors; no technical knowledge assumed.
- Two input modes:
  - File upload (drag/drop or browse; MP4, WebM, MOV, etc.) → playback with play/pause → adjust settings → export.
  - Live webcam mode → real-time ASCII feed with the same controls; "Stop camera" returns to upload screen.
- Export: WebM (recorded playback, MediaRecorder) or PNG (current frame).

## Brand personality & voice

- Retro terminal aesthetic with playful, creative-tool energy.
- Copy emphasizes instant, private, in-browser processing; friendly and practical.

## Visual design & UX direction

- Dark, CRT/terminal theme: scanlines, glow effects.
- Layout: main ASCII player viewport + right-hand control panel.
- Controls: character set presets (Classic ` .:-=+*#%@`, Blocks, Braille, Dense, custom), detail slider (40–300 columns), contrast, invert brightness, color modes (terminal green, amber CRT, white, original colors), compare-with-original toggle, webcam mirror toggle.
- Webcam mode: live feed is always "playing" (play button hidden); upload screen offers a "Use your webcam live" button below the drop zone; "Stop camera" button exits mode.
- Built with Vite + React, Tailwind, `lucide-react` icons; `@/` path alias.

## Decisions, constraints & rationale

- WebM/PNG only (browser-native MediaRecorder/canvas); no MP4 — WebM chosen for wide playability.
- Looping disabled during recording so exports stop at video end.
- Webcam stream managed via a dedicated hook (`useWebcam`); renderer horizontally mirrors the feed when the mirror toggle is on, since raw camera input feels backwards.
- "Show original" compare toggle was previously non-functional; now wired into the renderer.
- Camera access requires a secure context (HTTPS); noted to the user that plain HTTP previews may block it.
- Non-standard Tailwind utilities avoided; no extra UI/icon packages beyond React/Tailwind/lucide-react.

## Open questions & assumptions

- Export/recording behavior not visually verified in the build environment; user should test with a short clip.
- Webcam mode untested end-to-end; assumed getUserMedia permissions flow works as expected once deployed over HTTPS.
- Assumed acceptable that WebM replaces MP4 as export format.
- Performance with large videos / 300-column detail untested; may need frame-sampling throttling.
- Audio not preserved in exports (canvas recording is video-only) — unconfirmed whether that matters.