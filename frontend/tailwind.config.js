/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          50: "#f2fbf9",
          100: "#d2f5ed",
          200: "#a6eadb",
          300: "#6fdac2",
          400: "#34c1a5",
          500: "#13a289",
          600: "#0b816f",
          700: "#0c675a",
          800: "#0f534a",
          900: "#0f453e"
        }
      },
      boxShadow: {
        panel: "0 10px 40px rgba(15, 23, 42, 0.35)"
      }
    }
  },
  plugins: []
};
