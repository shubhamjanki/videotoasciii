export interface AsciiSettings {
  charset: string;
  invert: boolean;
  colorMode: ColorMode;
  columnCount: number;
  contrast: number;
  mirror: boolean;
  showOriginal: boolean;
}

export type ColorMode = 'green' | 'amber' | 'white' | 'source';

export interface VideoMeta {
  name: string;
  duration: number;
  width: number;
  height: number;
  sizeBytes: number;
}

export const DEFAULT_SETTINGS: AsciiSettings = {
  charset: ' .:-=+*#%@',
  invert: false,
  colorMode: 'green',
  columnCount: 120,
  contrast: 1,
  mirror: false,
  showOriginal: false,
};

export const CHARSET_PRESETS: { label: string; charset: string }[] = [
  { label: 'Classic', charset: ' .:-=+*#%@' },
  { label: 'Blocks', charset: ' ░▒▓█' },
  { label: 'Dense', charset: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$" },
  { label: 'Dots', charset: ' ⠁⠂⠄⡀⢀⠠⠐⠈⣿' },
  { label: 'Minimal', charset: ' .:*@' },
];

export const COLOR_MODES: { value: ColorMode; label: string }[] = [
  { value: 'green', label: 'Terminal green' },
  { value: 'amber', label: 'Amber CRT' },
  { value: 'white', label: 'Mono' },
  { value: 'source', label: 'Video colors' },
];
