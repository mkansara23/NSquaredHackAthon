/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-surface': 'rgba(15, 20, 25, 0.8)',
      },
    },
  },
  plugins: [],
}

