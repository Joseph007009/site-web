/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          50: '#f0fdf9',
          100: '#ccfbef',
          200: '#99f6e0',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          850: '#172033',
          900: '#0f172a',
          950: '#020617',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      typography: (theme) => ({
        cyber: {
          css: {
            '--tw-prose-body': theme('colors.dark[300]'),
            '--tw-prose-headings': theme('colors.cyber[400]'),
            '--tw-prose-code': theme('colors.cyber[300]'),
            '--tw-prose-pre-bg': theme('colors.dark[900]'),
            color: theme('colors.dark[300]'),
            h1: { color: theme('colors.cyber[400]') },
            h2: { color: theme('colors.cyber[400]') },
            h3: { color: theme('colors.cyber[300]') },
            code: {
              color: theme('colors.cyber[300]'),
              backgroundColor: theme('colors.dark[800]'),
              borderRadius: '0.25rem',
              padding: '0.125rem 0.375rem',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              backgroundColor: theme('colors.dark[900]'),
              border: `1px solid ${theme('colors.dark[700]')}`,
            },
            a: { color: theme('colors.cyber[400]') },
            strong: { color: theme('colors.dark[100]') },
            blockquote: {
              borderLeftColor: theme('colors.cyber[600]'),
              color: theme('colors.dark[400]'),
            },
          },
        },
      }),
      animation: {
        'pulse-cyber': 'pulse-cyber 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        'pulse-cyber': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        glow: {
          from: { textShadow: '0 0 5px #14b8a6, 0 0 10px #14b8a6' },
          to: { textShadow: '0 0 10px #14b8a6, 0 0 20px #14b8a6, 0 0 30px #14b8a6' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      boxShadow: {
        'cyber': '0 0 20px rgba(20, 184, 166, 0.15)',
        'cyber-lg': '0 0 40px rgba(20, 184, 166, 0.2)',
        'neon': '0 0 10px rgba(20, 184, 166, 0.5), 0 0 20px rgba(20, 184, 166, 0.3)',
      },
    },
  },
  plugins: [],
};
