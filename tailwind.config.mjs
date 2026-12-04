/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1B64A7',
          blueBright: '#2579C8',
          blueDark: '#134B80',
          blueNavy: '#071426',
          teal: '#2FA395',
          tealBright: '#2DD4BF',
          tealDark: '#1E8276',
          tealLight: '#E4FBF7',
          skyLight: '#EAF4FF',
        },
        neo: {
          pearl: '#F3F7FC',
          ink: '#081226',
          night: '#071426',
          slate: '#475569',
          muted: '#7C8BA1',
        },
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#1b64a7',
          600: '#165289',
          700: '#134b80',
          800: '#0f3c66',
          900: '#071426',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'Poppins', 'system-ui', 'sans-serif'],
        sans: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['Space Grotesk', 'Poppins', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'bio-glass':
          'inset 0 1px 0 rgba(255,255,255,0.92), 0 10px 34px -12px rgba(27, 100, 167, 0.14), 0 2px 8px -2px rgba(8, 18, 38, 0.04)',
        'bio-hover':
          'inset 0 1px 0 rgba(255,255,255,0.98), 0 22px 48px -14px rgba(27, 100, 167, 0.22), 0 6px 16px -4px rgba(47, 163, 149, 0.14)',
        'genz-glow': '0 14px 34px -10px rgba(27, 100, 167, 0.42), 0 4px 12px -2px rgba(47, 163, 149, 0.28)',
      },
    },
  },
  plugins: [],
};
