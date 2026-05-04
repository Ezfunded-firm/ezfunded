import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0a0c12',
          soft: '#0f121a',
          card: '#141823',
          line: '#1f2532',
        },
        ink: {
          DEFAULT: '#e7ebf3',
          dim: '#9aa3b8',
          mute: '#6b7385',
        },
        brand: {
          DEFAULT: '#7c5cff',
          alt: '#22d3ee',
          glow: '#a78bfa',
        },
        bull: '#16c784',
        bear: '#ea3943',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-grad':
          'radial-gradient(ellipse at top, rgba(124,92,255,0.25), transparent 60%), radial-gradient(ellipse at bottom right, rgba(34,211,238,0.18), transparent 60%)',
      },
    },
  },
  plugins: [],
} satisfies Config;
