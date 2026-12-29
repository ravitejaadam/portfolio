/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#070709',
        slatecard: '#101014',
        crimson: '#EF4444',
        primary: '#F3F4F6',
        muted: '#94A3B8',
        cyan: {
          DEFAULT: '#22D3EE',
          400: '#22D3EE',
          500: '#06B6D4',
        },
        emerald: {
          DEFAULT: '#34D399',
          400: '#34D399',
        },
        amber: {
          DEFAULT: '#FBBF24',
          400: '#FBBF24',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderColor: {
        subtle: 'rgba(148, 163, 184, 0.14)',
      },
      boxShadow: {
        'glow-cyan': '0 0 24px -4px rgba(34, 211, 238, 0.18)',
        'glow-emerald': '0 0 24px -4px rgba(52, 211, 153, 0.18)',
      },
    },
  },
  plugins: [],
};
