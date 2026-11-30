"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("khareedo:theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }
  return <button type="button" className="kh-icon-button" onClick={toggle} aria-label="Dark mode" aria-pressed={dark}>
    <i className={dark ? "fa-regular fa-sun" : "fa-regular fa-moon"} aria-hidden="true" />
  </button>;
}
