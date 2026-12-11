export const colors = {
  sky: "#F7FAFF",
  skyDeep: "#E8F1FF",
  cloud: "#F3F7FC",
  headerInk: "#1B3A6B",
  ink: "#1B3A6B",
  muted: "#5A6E8C",
  surface: "#FFFFFF",
  bg: "#FFFFFF",
  brand: "#5B8FCF",
  brandDark: "#1B3A6B",
  accent: "#F07A3A",
  tile: "#8EABD9",
  tileText: "#FFFFFF",
  banner: "#5B8FCF",
  line: "#E6EEF7",
  danger: "#C0392B",
  myth: "#E07A5F",
  fact: "#3D8B6E",
  star: "#F5C518",
  numberDots: ["#7EC8E3", "#A8D5A2", "#C5B3E0", "#F0A06B", "#F0A0C0"],
  /** Speech-bubble question tiles — white fill, coloured border + arrow */
  questionCards: [
    { bg: "#FFFFFF", border: "#F07A3A", arrow: "#F07A3A" },
    { bg: "#FFFFFF", border: "#E6B422", arrow: "#E6B422" },
    { bg: "#FFFFFF", border: "#E56B9A", arrow: "#E56B9A" },
    { bg: "#FFFFFF", border: "#8B6CCF", arrow: "#8B6CCF" },
    { bg: "#FFFFFF", border: "#4FA3E0", arrow: "#4FA3E0" },
    { bg: "#FFFFFF", border: "#4CAF7A", arrow: "#4CAF7A" },
    { bg: "#FFFFFF", border: "#F07A3A", arrow: "#F07A3A" },
    { bg: "#FFFFFF", border: "#E56B9A", arrow: "#E56B9A" },
  ],
};

/** Nunito — rounded friendly sans matching the product mockups */
export const fonts = {
  regular: "Nunito_400Regular",
  medium: "Nunito_500Medium",
  semibold: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
  extrabold: "Nunito_800ExtraBold",
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  /** Extra breath below the status-bar / notch safe area */
  screenTop: 12,
};

export const radii = {
  sheet: 28,
  pill: 999,
  tile: 28,
  card: 22,
};

/** Press feedback tokens — keep motion subtle inside Figma peach UI */
export const press = {
  opacity: 0.92,
  scale: 0.98,
};

/** Warm peach surfaces used by loaders / empty states */
export const peach = {
  bg: "#F4EFEA",
  gradient: ["#F8D7C8", "#F4EFEA", "#E8F3F6"] as const,
  coral: "#F0A07A",
  coralDeep: "#F2785C",
  ink: "#3A2E2A",
  muted: "#6B625B",
  skeleton: "#F6E3D6",
  download: "#FFF3EC",
};

export const appName = "Speech, Language & Communication";
