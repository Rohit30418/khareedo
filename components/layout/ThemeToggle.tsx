"use client";
import { useEffect, useState } from "react";
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      let saved: string | null = null;
      try { saved = localStorage.getItem("khareedo:theme"); } catch {}
      const theme = saved === "dark" || saved === "light" ? saved : media.matches ? "dark" : "light";
      root.dataset.theme = theme;
      root.classList.toggle("dark", theme === "dark");
      setDark(theme === "dark");
    }
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => { media.removeEventListener("change", sync); window.removeEventListener("storage", sync); };
  }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("khareedo:theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }
  return <button type="button" className="kh-icon-button" onClick={toggle} aria-label="Dark mode" aria-pressed={dark}><i className={dark ? "fa-regular fa-sun" : "fa-regular fa-moon"} aria-hidden="true" /></button>;
}
