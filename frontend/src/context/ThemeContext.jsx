import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Display preferences: colour theme (system / light / dark) and contrast (system / more / normal).
// Saved in localStorage under the same key that public/theme-init.js reads before React starts.
const STORAGE_KEY = "ashbourne-display";
const ThemeContext = createContext(null);

const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
};

const useMedia = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);
  return matches;
};

export const ThemeProvider = ({ children }) => {
  const saved = readSaved();
  const [mode, setMode] = useState(["light", "dark"].includes(saved.mode) ? saved.mode : "system");
  const [contrast, setContrast] = useState(["more", "normal"].includes(saved.contrast) ? saved.contrast : "system");

  const systemLight = useMedia("(prefers-color-scheme: light)");
  const systemMore = useMedia("(prefers-contrast: more)");

  const resolved = mode === "system" ? (systemLight ? "light" : "dark") : mode;
  const highContrast = contrast === "system" ? systemMore : contrast === "more";

  useEffect(() => {
    const root = document.documentElement;
    // Fade colours for a moment so the switch is not a hard flash (skipped for reduced motion in CSS).
    root.classList.add("theme-fade");
    root.setAttribute("data-theme", resolved);
    if (highContrast) root.setAttribute("data-contrast", "more");
    else root.removeAttribute("data-contrast");
    const timer = setTimeout(() => root.classList.remove("theme-fade"), 300);
    return () => clearTimeout(timer);
  }, [resolved, highContrast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, contrast }));
    } catch {
      // Private mode or storage full: the choice simply isn't remembered.
    }
  }, [mode, contrast]);

  const toggleContrast = useCallback(() => setContrast(highContrast ? "normal" : "more"), [highContrast]);

  const value = useMemo(
    () => ({ mode, setMode, resolved, highContrast, toggleContrast }),
    [mode, resolved, highContrast, toggleContrast]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
