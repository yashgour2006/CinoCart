/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        heading: ['Sora', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',  // violet — primary CTA
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        secondary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          400: '#818cf8',
          500: '#6366f1',  // indigo — secondary accent
          600: '#4f46e5',
          700: '#4338ca',
        },
        warm: {
          400: '#fb923c',
          500: '#f97316',  // orange — badges, trending, highlights
          600: '#ea580c',
        },
        accent: {
          50:  '#f0fdf4',
          500: '#22c55e',  // green for savings / COD / In-Stock
          600: '#16a34a',
        }
      },
      boxShadow: {
        'card':       '0 2px 8px -1px rgba(0, 0, 0, 0.08), 0 1px 4px -1px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 12px 24px -4px rgba(0, 0, 0, 0.12), 0 4px 8px -2px rgba(0, 0, 0, 0.06)',
        'violet':     '0 4px 14px 0 rgba(124, 58, 237, 0.35)',
      }
    },
  },
  plugins: [],
}
