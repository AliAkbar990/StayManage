/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5f8',
          100: '#dce8ef',
          200: '#bcd3e0',
          300: '#90b4c9',
          400: '#6294ae',
          500: '#437a97',
          600: '#346480',
          700: '#225470',
          800: '#1d455d',
          900: '#1a3b4f',
          950: '#122535',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(16 24 40 / 0.05), 0 1px 3px 0 rgb(16 24 40 / 0.06)',
        pop: '0 10px 30px -8px rgb(16 24 40 / 0.25)',
      },
    },
  },
  plugins: [],
};
