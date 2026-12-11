"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";
const Ctx = createContext<{ theme: Theme; setTheme: (t: Theme) => void; toggle: () => void }>({
  theme: "light", setTheme: () => {}, toggle: () => {},
});

/* Light is the default for first-time visitors, regardless of the OS setting. Only an explicit toggle is stored.
   Runs in <head> before paint, so there is no flash of the wrong theme. */
export const themeInitScript = `(function(){var t='light';try{var s=localStorage.getItem('tw.theme');if(s==='dark'||s==='light'){t=s}}catch(e){}var d=document.documentElement;d.classList.toggle('dark',t==='dark');d.dataset.theme=t;d.style.colorScheme=t})();`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  useEffect(() => {
    const t = (document.documentElement.dataset.theme as Theme) || "light";
    setThemeState(t);
  }, []);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
    try { localStorage.setItem("tw.theme", t); } catch { /* ignore */ }
  }, []);
  const toggle = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);
  return <Ctx.Provider value={{ theme, setTheme, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
