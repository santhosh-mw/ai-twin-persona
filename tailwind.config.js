/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // mi-web-app color scheme
        'aqua': {
          DEFAULT: '#1D9F9F',
          '50': '#E6F5F5',
          '100': '#CCEBEB',
          '200': '#99D7D7',
          '300': '#66C3C3',
          '400': '#33AFAF',
          '500': '#1D9F9F',
          '600': '#177F7F',
          '700': '#115F5F',
          '800': '#0C4040',
          '900': '#062020',
        },
        'purple': {
          DEFAULT: '#6B46C1',
          '50': '#F3F0FF',
          '100': '#E9E3FF',
          '200': '#D1C7FF',
          '300': '#B9ABFF',
          '400': '#A18FFF',
          '500': '#6B46C1',
          '600': '#55389A',
          '700': '#402A73',
          '800': '#2A1C4D',
          '900': '#150E26',
        },
        'flux': {
          'black': {
            '12': 'rgba(0, 0, 0, 0.12)',
            '26': 'rgba(0, 0, 0, 0.26)',
            '54': 'rgba(0, 0, 0, 0.54)',
            '65': 'rgba(0, 0, 0, 0.65)',
            '87': 'rgba(0, 0, 0, 0.87)',
          },
          'white': '#FFFFFF',
          'aqua': '#1D9F9F',
          'purple': '#6B46C1',
        },
      },
    },
  },
  plugins: [],
}
