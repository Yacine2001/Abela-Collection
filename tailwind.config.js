/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF9F4',
        cream: '#F3EDE2',
        sand: '#E8DFD0',
        charcoal: '#16140F',
        ink: '#1A1A1A',
        gold: '#C2A35A',
        champagne: '#D8C49A',
        muted: '#8A8175',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Jost', 'Inter', 'system-ui', 'sans-serif'],
        arabic: ['Tajawal', 'Amiri', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -18px rgba(22,20,15,0.25)',
        nav: '0 -4px 30px -12px rgba(22,20,15,0.18)',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
      },
      animation: {
        fadeIn: 'fadeIn .4s ease both',
        slideUp: 'slideUp .45s ease both',
        scaleIn: 'scaleIn .3s ease both',
      },
    },
  },
  plugins: [],
}
