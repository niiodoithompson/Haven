
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ghana-red': '#CE1126',
        'ghana-gold': '#D4AF37',
        'ghana-green': '#006B3F',
        'obsidian': '#050505',
      },
      fontFamily: {
        'sans': ['Outfit', 'sans-serif'],
        'serif': ['Fraunces', 'serif'],
        'mono': ['Space Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
