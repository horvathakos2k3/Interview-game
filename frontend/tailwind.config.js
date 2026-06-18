/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  // Category colors come from the database (CategoryCard uses category.color),
  // so Tailwind cannot see them in the source and would purge them. Safelist
  // the whole palette at the shades the categories use, so they always exist.
  safelist: [
    {
      pattern:
        /^bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(400|500|600)$/,
    },
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};