/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1B64A7',
          blueDark: '#134B80',
          blueNavy: '#091321',
          teal: '#2FA395',
          tealDark: '#238277',
          tealLight: '#E8F7F5',
          skyLight: '#F0F6FC',
        },
        seoul: {
          porcelain: '#F6F7F9',
          surface: '#FFFFFF',
          subtle: '#EFF2F6',
          obsidian: '#0B1220',
          midnight: '#091321',
          graphite: '#526071',
          muted: '#8592A3',
          line: 'rgba(11, 18, 32, 0.07)',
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
          900: '#091321',
        },
        clinical: {
          dark: '#0B1220',
          slate: '#334155',
          muted: '#64748B',
          light: '#F6F7F9',
          card: '#FFFFFF',
          border: '#E5E9F0',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Poppins', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        poppins: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        ceramic: '0 1px 2px rgba(11, 18, 32, 0.03), 0 8px 24px -8px rgba(11, 18, 32, 0.06)',
        'ceramic-hover': '0 4px 12px rgba(11, 18, 32, 0.04), 0 18px 38px -12px rgba(27, 100, 167, 0.12)',
        acrylic: '0 8px 32px -8px rgba(11, 18, 32, 0.08)',
      },
    },
  },
  plugins: [],
};
