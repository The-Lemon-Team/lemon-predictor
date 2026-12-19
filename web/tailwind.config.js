/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.05)',
        elevated: '0 20px 50px -15px rgba(15, 23, 42, 0.35)',
      },
    },
  },
  plugins: [],
};
