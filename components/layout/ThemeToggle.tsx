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
  return <button type="button" className="kh-icon-button" onClick={toggle} aria-label="Dark mode" aria-pressed={dark}><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/></> : <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>}</svg></button>;
}
