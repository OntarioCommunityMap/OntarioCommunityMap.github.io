/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        ink: '#1A1A1A',
        'ontario-blue': '#0066CC',
        'ontario-blue-dark': '#00478F',
        'ontario-red': '#D81A21',
        'ontario-grey': '#666666',
        'ontario-grey-light': '#F2F2F2',
      },
      fontFamily: {
        body: ['Open Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
        heading: ['Raleway Modified', 'Open Sans', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
