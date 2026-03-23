/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

export const Colors = {
  // Backgrounds
  background: "#0F1415",
  surface: "#151B1C",
  elevatedSurface: "#1C2426",

  // Borders
  border: "#2A3335",

  // Primary
  primary: "#009B8E",
  primaryHover: "#00B3A3",
  primaryMuted: "#1F6F6A",
  primaryGradient: "#00C2B2",

  // Text
  textPrimary: "#E6F1F0",
  textSecondary: "#A7B4B3",
  textTertiary: "#6C7A79",
  textDisabled: "#4A5554",

  // Semantic
  success: "#2ECC71",
  warning: "#F39C12",
  error: "#E74C3C",
  info: "#3498DB",

  // Accent
  accentGlow: "#37E6D4",

  // Legacy light/dark structure (kept for compatibility)
  light: {
    text: "#E6F1F0",
    background: "#0F1415",
    tint: "#009B8E",
    icon: "#A7B4B3",
    tabIconDefault: "#6C7A79",
    tabIconSelected: "#009B8E",
  },
  dark: {
    text: "#E6F1F0",
    background: "#0F1415",
    tint: "#009B8E",
    icon: "#A7B4B3",
    tabIconDefault: "#6C7A79",
    tabIconSelected: "#009B8E",
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
