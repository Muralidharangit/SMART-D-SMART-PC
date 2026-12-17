tailwind.config = {
  theme: {
    extend: {
      colors: {
        // Deep slate neutrals for crisp contrast
        ink: {
          DEFAULT: '#0F172A',
          900: '#090D16',
          800: '#1E293B',
          700: '#334155',
          500: '#475569',
          400: '#64748B',
          300: '#CBD5E1'
        },
        // Deep crimson-burgundy for dark contrast bands (matches reference theme)
        wine: {
          900: '#5C0716',
          800: '#780A1D',
          700: '#8F0E24'
        },
        // Refined brand crimson
        crimson: {
          DEFAULT: '#C8102E',
          600: '#C8102E',
          500: '#E11D48',
          400: '#FB7185',
          700: '#A50E24',
          800: '#7F0B1D'
        },
        blush: {
          50: '#FFF5F6',
          100: '#FFE4E8',
          200: '#FECDD3',
          300: '#FDA4AF'
        },
        // Clean modern surfaces
        cream: '#FAFAFA',
        sand: '#F3F4F6'
      },
      fontFamily: {
        display: ['Oswald', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        crimson: '0 14px 32px -12px rgba(200, 16, 46, 0.45)',
        soft: '0 24px 48px -24px rgba(15, 23, 42, 0.22)',
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -16px rgba(15, 23, 42, 0.12)'
      }
    }
  }
};
