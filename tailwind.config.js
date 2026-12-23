import typography from '@tailwindcss/typography'

// Os valores ficam em src/style.css. Aqui cada variável só ganha o nome da classe

/** Cor em canais "R G B": aceita opacidade, como em bg-primary/10 */
const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`

/** Cor que já traz a opacidade dela, diferente em cada tema: não aceita /10 */
const translucent = (name) => `var(--color-${name})`

const colors = (names, toValue) => Object.fromEntries(names.map(name => [name, toValue(name)]))

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    // Fora do extend: substituem os do Tailwind, então bg-gray-200 ou rounded-xl nem existem
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      ...colors([
        'canvas', 'sidebar', 'surface', 'surface-hover', 'field', 'well', 'fill', 'fill-strong',
        'ink', 'ink-soft', 'ink-muted', 'ink-subtle', 'ink-faint',
        'line', 'line-strong',
        'primary', 'primary-ink', 'on-primary',
        'danger', 'danger-fill', 'danger-fill-hover', 'on-danger',
        'success', 'warning', 'info', 'accent', 'streak',
        'scrim', 'on-scrim', 'tier-gap',
        'score-top', 'score-high', 'score-mid', 'score-low', 'score-bad',
      ], color),
      ...colors([
        'soft', 'hover', 'chip', 'active', 'backdrop', 'primary-soft',
        'danger-soft', 'danger-line', 'success-soft', 'success-line', 'warning-soft', 'info-soft', 'accent-soft',
      ], translucent),
    },
    borderRadius: {
      none: '0',
      full: '9999px',
      tag: 'var(--radius-tag)',
      control: 'var(--radius-control)',
      card: 'var(--radius-card)',
      field: 'var(--radius-field)',
      export: 'var(--radius-export)',
    },
    // A cor fica escrita aqui, e não em variável, para shadow-primary/20 conseguir trocá-la
    boxShadow: {
      none: 'none',
      card: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      raised: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      overlay: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    },
    extend: {
      borderColor: { DEFAULT: 'rgb(var(--color-line))' },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        micro: ['var(--text-micro)', { lineHeight: '1.5' }],
        section: ['var(--text-section)', { lineHeight: '1.4' }],
        title: ['var(--text-title)', { lineHeight: '1.2' }],
        hero: ['var(--text-hero)', { lineHeight: '1' }],
      },
      maxWidth: {
        'page-narrow': 'var(--page-narrow)',
        'page-medium': 'var(--page-medium)',
        'page-wide': 'var(--page-wide)',
      },
      spacing: {
        'page-x': 'var(--page-x)',
        'page-y': 'var(--page-y)',
        'page-narrow-x': 'var(--page-narrow-x)',
        'page-narrow-y': 'var(--page-narrow-y)',
        card: 'var(--card-padding)',
      },
      zIndex: {
        loader: '100',
        toast: '9999',
      },
      // Textos do blog (classe prose): sem as aspas e crases que o plugin põe em volta de citação e código
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-bullets': 'rgb(var(--color-ink-muted))',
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
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        }
      },
      animation: {
        'organic-spin': 'organic-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
        shimmer: 'shimmer 1.5s infinite',
      }
    },
  },
  plugins: [typography],
}
