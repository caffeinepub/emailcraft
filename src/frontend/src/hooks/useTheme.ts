import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

function getSystemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(theme: Theme) {
  const isDark = theme === "dark" || (theme === "system" && getSystemDark());
  document.documentElement.classList.toggle("dark", isDark);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem("theme") as Theme) || "system";
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Also listen for system preference changes when theme is "system"
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const toggleTheme = () => {
    const currentIsDark =
      theme === "dark" || (theme === "system" && getSystemDark());
    const next: Theme = currentIsDark ? "light" : "dark";
    localStorage.setItem("theme", next);
    setTheme(next);
  };

  const isDark = theme === "dark" || (theme === "system" && getSystemDark());

  return { theme, toggleTheme, isDark };
}
