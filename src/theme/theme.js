import { MD3LightTheme } from "react-native-paper"

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#E53E3E", // Blood red
    secondary: "#38A169", // Green for success
    accent: "#3182CE", // Blue for info
    background: "#FFFFFF",
    surface: "#F7FAFC",
    text: "#2D3748",
    placeholder: "#A0AEC0",
    border: "#E2E8F0",
    notification: "#E53E3E",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
}
