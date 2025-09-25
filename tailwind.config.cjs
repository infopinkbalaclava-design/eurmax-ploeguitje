/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#00826e',
          600: '#006f5c',
          700: '#005f4e',
        },
      },
      boxShadow: {
        card: '0 2px 8px rgba(0,130,110,0.08)'
      },
      borderRadius: {
        mdx: '18px',
        smx: '12px'
      }
    },
  },
  plugins: [],
};
