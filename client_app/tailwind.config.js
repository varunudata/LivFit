/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx}", "./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        livfit: {
          navy: "#0A3378",
          navyDark: "#041A44",
          navyLight: "#1249A8",
          canvas: "#EDF3FF",
          surface: "#FFFFFF",
          ink: "#060B14",
          muted: "#5A6B86",
          border: "#D5E0F5",
          yellow: "#FBD85D",
          green: "#32E36E",
          orange: "#D95F2B",
          link: "#1646F5",
        },
      },
    },
  },
  plugins: [],
};
