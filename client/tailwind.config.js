/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#f0f5ff',
          100: '#e0ebff',
          200: '#c7d8fe',
          300: '#a3bdfd',
          400: '#7c94fa',
          500: '#5b6ef7',
          600: '#4352f2',
          700: '#353fe0',
          800: '#2e35b6',
          900: '#2c3091',
        },
      },
    },
  },
  plugins: [],
};
