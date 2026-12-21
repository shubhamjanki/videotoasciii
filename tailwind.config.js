/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0c0a',
          900: '#0e120e',
          850: '#121712',
          800: '#1a211a',
          700: '#2a352a',
        },
        terminal: {
          DEFAULT: '#4ade80',
          dim: '#22c55e',
          bright: '#86efac',
        },
        amber: {
          crt: '#fbbf24',
        },
      },
    },
  },
  plugins: [],
};
