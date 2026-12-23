import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1DB954',
        backgroundLight: '#f3f4f6', 
        backgroundDark: '#121212',
        surfaceLight: '#ffffff',
        surfaceDark: '#1e1e1e',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      // Textos do blog (classe prose): sem as aspas e crases que o plugin põe em volta de citação e código
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-bullets': '#6b7280',
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
          },
        },
      },
      keyframes: {
        'organic-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '40%': { transform: 'rotate(180deg)' },
          '100%': { transform: 'rotate(360deg)' }
        }
      },
      animation: {
        'organic-spin': 'organic-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
      }
    },
  },
  plugins: [typography],
}