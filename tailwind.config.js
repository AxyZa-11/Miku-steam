/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        miku: {
          main: '#00BFA5',
          sub: '#33CCCC',
          ink: '#1A1A2E',
          sky: '#E0F7FA',
          pink: '#FF4081',
        },
      },
    },
  },
  plugins: [],
}

