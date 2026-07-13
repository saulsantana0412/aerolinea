/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          gold: '#ca8a04',
          goldDark: '#854d0e',
          goldLight: '#fef3c7',
          dark: '#1c1917',
          bg: '#fafaf9',
          error: '#dc2626',
          border: '#e7e5e4',
        }
      },
      fontFamily: {
        serif: ['Merriweather', 'serif'],
        sans: ['Inter', 'Arial', 'sans-serif'],
      },
      fontSize: {
        'display': ['48px', { lineHeight: '1.1' }],
        'h1': ['32px', { lineHeight: '1.2' }],
        'h2': ['24px', { lineHeight: '1.3' }],
        'body': ['16px', { lineHeight: '1.5' }],
        'small': ['14px', { lineHeight: '1.4' }],
        'ui': ['10px', { lineHeight: '1', letterSpacing: '0.25em' }],
      },
      spacing: {
        'xs': '4px', 'sm': '8px', 'md': '16px', 'lg': '32px', 'xl': '64px', '2xl': '128px',
      },
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        'elevated': '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      },
      borderWidth: { 'DEFAULT': '1px' },
    },
  },
};