export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#0A0F1C',
          secondary: '#0D1422',
          card: '#111827',
          'card-hover': '#1A2333',
          elevated: '#182033',
        },
        amber: {
          primary: '#FFB703',
          hover: '#FFC94D',
          dark: '#CC8A00',
          glow: 'rgba(255,183,3,0.25)',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#CBD5E1',
          muted: '#94A3B8',
          disabled: '#64748B',
        },
        border: {
          default: '#253044',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        button: '12px',
        sm: '10px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0,0,0,0.25)',
        medium: '0 8px 30px rgba(0,0,0,0.35)',
        strong: '0 12px 40px rgba(0,0,0,0.45)',
      }
    }
  },
  plugins: [],
}
