/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          violet: '#7955E8',
          violetDark: '#6340D4',
          deep: '#33205D',
          coral: '#FF806B',
          coralSoft: '#FFF0ED',
          lime: '#C7F36B',
          limeDark: '#9FD637',
          lavender: '#F0EAFE',
          bg: '#F8F7FC',
          ink: '#252039',
          muted: '#77738A',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(37, 32, 57, 0.06), 0 2px 6px -1px rgba(37, 32, 57, 0.03)',
        elevated: '0 18px 45px -12px rgba(51, 32, 93, 0.14), 0 4px 14px -4px rgba(51, 32, 93, 0.06)',
        glow: '0 10px 30px -6px rgba(121, 85, 232, 0.35)',
        coralGlow: '0 10px 28px -6px rgba(255, 128, 107, 0.35)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 1.8s infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.72' },
        },
      },
    },
  },
  plugins: [],
};
