import { Platform } from "react-native";

/**
 * Exact colors sampled directly from the 23 LivFit mobile reference PNGs.
 */
export const COLORS = {
  // Primary Navy & Hero
  navy: "#0B3575",
  navyHeroTop: "#084090",
  navyHeroMid: "#052B67",
  navyHeroBottom: "#022249",

  // Button Gradients
  blueBtnStart: "#08499E",
  blueBtnMid: "#063678",
  blueBtnEnd: "#05275A",

  // Screen Canvas Vertical Gradient (white top -> soft sky blue bottom)
  canvasTop: "#FFFFFF",
  canvasMid: "#F4F8FF",
  canvasBottom: "#DCE8FF",

  // Surfaces & Borders
  surface: "#FFFFFF",
  cardBorder: "#E4EBF7",
  inputBorder: "#B8C5DC",
  mutedTile: "#E5EAF5",
  disabledCard: "#E5E9F2",

  // Text & Obsidian Actions
  obsidian: "#05070F",
  ink: "#060B14",
  slate: "#1E293B",
  muted: "#5A6B86",
  disabledText: "#4A5568",

  // Accents
  yellow: "#FBD463",
  yellowModal: "#F9D367",
  filterYellow: "#F4D06F",
  filterGreen: "#7CF175",
  filterRed: "#DA0B16",
  meldGreen: "#36D053",
  playCrimson: "#C2274A",
  calorieStart: "#D9632B",
  calorieEnd: "#B83B1D",
  link: "#1646F5",
};

export const CANVAS_GRADIENT = [
  COLORS.canvasTop,
  COLORS.canvasMid,
  COLORS.canvasBottom,
];

export const SERIF_FONT = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});

export const SCRIPT_FONT = Platform.select({
  ios: "Snell Roundhand",
  android: "serif",
  default: "Georgia",
});

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: "#0B3575",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: { elevation: 3 },
    default: {},
  }),
  button: Platform.select({
    ios: {
      shadowColor: "#02183B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.24,
      shadowRadius: 7,
    },
    android: { elevation: 5 },
    default: {},
  }),
  modal: Platform.select({
    ios: {
      shadowColor: "#02183B",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.28,
      shadowRadius: 20,
    },
    android: { elevation: 10 },
    default: {},
  }),
};

export const CARD_SURFACE = {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.cardBorder,
};

export const INPUT_STYLE = {
  paddingVertical: 0,
  textAlignVertical: "center",
};
