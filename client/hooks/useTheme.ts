import { Colors } from "@/constants/theme";
import { useColorScheme, useColorSchemeActions } from "@/providers/ColorSchemeProvider";

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[colorScheme ?? "light"];

  const actions = useColorSchemeActions();

  return {
    theme,
    isDark,
    toggleDarkMode: actions?.toggleDarkMode,
    preference: actions?.preference,
  };
}
