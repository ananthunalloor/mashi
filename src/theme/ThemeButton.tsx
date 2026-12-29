import { Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";

import { IconButton } from "../components/ui/IconButton";
import { applyTheme, loadTheme, nextTheme, saveTheme } from "./theme";

const icons = { system: Monitor, light: Sun, dark: Moon };

/** Temporary place for the theme setting, until the settings screen (T-23). */
export function ThemeButton() {
  const [theme, setTheme] = useState(loadTheme);

  function change() {
    const next = nextTheme(theme);
    applyTheme(next);
    saveTheme(next);
    setTheme(next);
  }

  return <IconButton icon={icons[theme]} label={`Theme: ${theme}`} onClick={change} />;
}
