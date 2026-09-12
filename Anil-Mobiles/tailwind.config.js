/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep trustworthy blue — primary brand color
        brand: {
          50: '#EAF2F8',
          100: '#CFE2F0',
          200: '#9FC5E1',
          300: '#6FA8D2',
          400: '#3F8BC3',
          500: '#1E6DA6',
          600: '#0F4C81',
          700: '#0C3D68',
          800: '#092E4E',
          900: '#061F35',
        },
        // Fresh green — used for availability / active offers / success
        leaf: {
          50: '#E9F7F0',
          100: '#C8ECDA',
          200: '#96DAB8',
          300: '#5FC494',
          400: '#33AC77',
          500: '#1F8F5F',
          600: '#17734B',
          700: '#125A3B',
        },
        ink: {
          50: '#F6F8FA',
          100: '#EDF1F5',
          200: '#DCE3EA',
          300: '#B9C4CE',
          400: '#8697A6',
          500: '#5B6B7A',
          600: '#3E4C59',
          700: '#293440',
          800: '#1B242C',
          900: '#111820',
        },
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 24, 32, 0.06), 0 4px 16px rgba(17, 24, 32, 0.06)',
        pop: '0 8px 30px rgba(15, 76, 129, 0.16)',
      },
      borderRadius: {
        xl2: '1.1rem',
      },
      keyframes: {
        splashIn: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        splashOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
      },
      animation: {
        splashIn: 'splashIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        splashOut: 'splashOut 0.4s ease-in forwards',
      },
    },
  },
  plugins: [],
};