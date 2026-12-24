/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#4BB4E6',
          'primary-hover': '#33A0D6',
          'primary-dark': '#1F87BA',
          secondary: '#8FBFD6',
          soft: '#7DD3FC',
          navy: '#0A2540',
          slate: '#2D3A4A',
          muted: '#4A6FA5',
          subtext: '#5F6A7A',
          bg: {
            splash: '#B3E7FF',
            role: '#C6ECFF',
            premium: '#CFEFFF',
            app: '#DFF4FF',
            student: '#CDEBFF',
            surface: '#F0F8FF',
            profile: '#D9F1FF',
            tint: '#E0F2FF',
          },
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(10, 37, 64, 0.10), 0 2px 8px -2px rgba(75, 180, 230, 0.12)',
        'card-hover': '0 14px 36px -12px rgba(10, 37, 64, 0.16), 0 4px 12px -2px rgba(75, 180, 230, 0.18)',
        button: '0 6px 20px -6px rgba(75, 180, 230, 0.55)',
      },
      borderRadius: {
        card: '1.25rem',
        'card-lg': '1.5rem',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.35s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
