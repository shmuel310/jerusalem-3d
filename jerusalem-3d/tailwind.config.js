/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        limestone: {
          50: '#FAF7F0',
          100: '#F3ECE0',
          200: '#E5D9C3',
          300: '#D2C0A0',
          700: '#5D5242',
          900: '#26211A',
        },
        gold: {
          400: '#D4AF37',
          500: '#B8922A',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans TC"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
