/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif']
      },
      colors: {
        ink: '#1e2926',
        forest: '#315b4c',
        lime: '#d9f36a',
        paper: '#f7f8f6'
      }
    }
  },
  plugins: []
};
