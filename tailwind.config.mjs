/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1B64A7',
          blueDark: '#134B80',
          navy: '#081526',
          teal: '#2FA395',
          tealDark: '#1F7A6F',
        },
        canvas: '#F8FAFC',
        ink: '#0A1628',
        muted: '#5B6B80',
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
          900: '#081526',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'Poppins', 'system-ui', 'sans-serif'],
        sans: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['Space Grotesk', 'Poppins', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
