/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      colors: {
        sand: {
          50: '#F8F5EE',
          100: '#F5F0E6',
          200: '#EDE5D6',
          300: '#DCD3C2',
        },
        pistachio: {
          DEFAULT: '#93A889',
          dark: '#7A8F70',
          pale: '#E4EAD9',
        },
        olive: {
          DEFAULT: '#2C302A',
          muted: '#636960',
        },
        khalti: {
          DEFAULT: '#5C2D91',
          dark: '#4a2473',
          light: '#7B4DB3',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
