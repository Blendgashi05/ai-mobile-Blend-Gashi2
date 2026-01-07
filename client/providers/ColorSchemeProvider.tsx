import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ColorScheme = "light" | "dark";
type ThemePreference = "light" | "dark" | "system";

interface ColorSchemeContextType {
  colorScheme: ColorScheme;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
  toggleDarkMode: () => void;
}

const ColorSchemeContext = createContext<ColorSchemeContextType | null>(null);

const THEME_STORAGE_KEY = "@theme_preference";

export function ColorSchemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (saved === "light" || saved === "dark" || saved === "system") {
        setPreferenceState(saved);
      }
    });
  }, []);

  const setPreference = (pref: ThemePreference) => {
    setPreferenceState(pref);
    AsyncStorage.setItem(THEME_STORAGE_KEY, pref);
  };

  const toggleDarkMode = () => {
    const currentEffective =
      preference === "system" ? systemColorScheme || "light" : preference;
    const newPref = currentEffective === "dark" ? "light" : "dark";
    setPreference(newPref);
  };

  const colorScheme: ColorScheme =
    preference === "system"
      ? (systemColorScheme as ColorScheme) || "light"
      : preference;

  const value = {
    colorScheme,
    preference,
    setPreference,
    toggleDarkMode,
  };

  return (
    <ColorSchemeContext.Provider value={value}>
      {children}
    </ColorSchemeContext.Provider>
  );
}

export function useColorSchemeContext() {
  const context = useContext(ColorSchemeContext);
  if (!context) {
    throw new Error(
      "useColorSchemeContext must be used within a ColorSchemeProvider"
    );
  }
  return context;
}

export function useColorScheme(): ColorScheme {
  const context = useContext(ColorSchemeContext);
  const systemColorScheme = useSystemColorScheme();

  if (context) {
    return context.colorScheme;
  }

  return (systemColorScheme as ColorScheme) || "light";
}

export function useColorSchemeActions() {
  const context = useContext(ColorSchemeContext);
  if (!context) {
    return null;
  }
  return {
    toggleDarkMode: context.toggleDarkMode,
    setPreference: context.setPreference,
    preference: context.preference,
  };
}

export { ColorSchemeContext };
