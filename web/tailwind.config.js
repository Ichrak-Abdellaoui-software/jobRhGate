/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#6C63FF' },
        graybg: '#eef1f5'
      }
    }
  },
  plugins: []
}
