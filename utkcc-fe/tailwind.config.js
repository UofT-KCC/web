/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        // Tablet layouts start at an iPad mini held upright (744px).
        md: '744px',
      },
      padding: {
        'safe-top': 'calc(env(safe-area-inset-top, 15px) - 15px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        'safe-left': 'env(safe-area-inset-left, 0px)',
        'safe-right': 'env(safe-area-inset-right, 0px)',
      },
      fontFamily: {
        mainfont: ['var(--font-main)'],
      },
      colors: {
        'kcc-theme': 'var(--main-theme-color)',
        'kcc-theme-darker': 'var(--main-theme-color-darker)',
        'kcc-gray': 'var(--theme-gray-color)',
      },
      fontSize: {
        '2xs': '0.625rem',
        '3xs': '0.5rem',
        // Section headings beside other content: 42px on a small tablet in
        // landscape, growing to 60px on a large laptop.
        intro: 'clamp(2.625rem, 4.1vw, 3.75rem)',
      },
      gridTemplateColumns: {
        'right-tilt-twin-columns': 'minmax(0, 1fr) minmax(0, 1.5fr)',
      },
      gridTemplateRows: {
        '3-auto-rows': '15vh minmax(0, max-content) minmax(0, 1fr)',
      },
    },
  },
  plugins: [],
};
