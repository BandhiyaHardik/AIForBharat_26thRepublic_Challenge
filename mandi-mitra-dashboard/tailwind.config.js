/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: '#FF671F',
        white: '#FFFFFF',
        green: '#046A38',
        'tricolor-saffron': '#FF671F',
        'tricolor-white': '#FFFFFF',
        'tricolor-green': '#046A38',
      },
      fontFamily: {
        'hindi': ['Noto Sans Devanagari', 'sans-serif'],
        'gujarati': ['Noto Sans Gujarati', 'sans-serif'],
        'arabic': ['Noto Sans Arabic', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 1s infinite',
      },
      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [],
}