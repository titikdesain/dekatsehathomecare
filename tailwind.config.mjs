/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1B64A7',
          blueDark: '#134B80',
          blueNavy: '#0C2D4D',
          teal: '#36A496',
          tealDark: '#2C857A',
          tealLight: '#E6F7F5',
          skyLight: '#F0F7FF',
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
          900: '#0c2d4d',
        },
        clinical: {
          dark: '#0F172A',
          slate: '#334155',
          muted: '#64748B',
          light: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
        }
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        poppins: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
