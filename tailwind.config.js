/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dev: {
          bg: '#1e1e1e',
          panel: '#252526',
          border: '#3e3e42',
          text: '#cccccc',
          accent: '#007acc',
          'accent-hover': '#1a8ad4',
          stack: '#388a34',
          webapi: '#d4a72c',
          callback: '#4fc1ff',
          microtask: '#c586c0',
          error: '#f48771',
          warning: '#cca700',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
