import { createContext, useContext, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { DARK_COLORS, LIGHT_COLORS, type ThemeColors } from "@/constants/colors";

type ThemeContextValue = {
  isDark: boolean;
  colors: ThemeColors;
  setDark: (value: boolean) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [isDark, setDark] = useState(system === "dark");

  const value = {
    isDark,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    setDark,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme harus di dalam AppThemeProvider");
  return ctx;
}