import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#0a0c12', soft: '#0f121a', card: '#141823', line: '#1f2532' },
        ink: { DEFAULT: '#e7ebf3', dim: '#9aa3b8', mute: '#6b7385' },
        brand: { DEFAULT: '#22d3ee', alt: '#7c5cff' },
        bull: '#16c784',
        bear: '#ea3943',
      },
    },
  },
} satisfies Config;
