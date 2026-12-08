"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export default function ThemeToggle({ floating = false }: { floating?: boolean }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  return (
    <button type="button" onClick={toggle}
      className={`theme-toggle${floating ? " floating" : ""}`}
      title={theme === "dark" ? "Mode terang" : "Mode gelap"}
      aria-label={theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"}>
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}
