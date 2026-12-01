export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0B1F3A', 800: '#12304F' },
        teal: { 500: '#14B8A6', 600: '#0d9488' },
        cyan: { 400: '#22D3EE' },
        mint: { 50: '#ECFEFF' },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-mesh': 'linear-gradient(135deg, #0B1F3A 0%, #14B8A6 55%, #22D3EE 100%)',
      },
    },
  },
  plugins: [],
};
