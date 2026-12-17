"use client";
import { useEffect, useState } from "react";
import type { ToastMessage } from "@/lib/toast";
export default function ToastHost() {
  const [messages, setMessages] = useState<(ToastMessage & { id: number })[]>([]);
  useEffect(() => {
    let sequence = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const show = (event: Event) => {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      const id = ++sequence;
      setMessages(items => [...items.slice(-2), { ...detail, id }]);
      const timer = setTimeout(() => { setMessages(items => items.filter(item => item.id !== id)); timers.delete(timer); }, 3200);
      timers.add(timer);
    };
    window.addEventListener("khareedo:toast", show);
    return () => { window.removeEventListener("khareedo:toast", show); timers.forEach(clearTimeout); };
  }, []);
  return <div className="kh-toast-stack" aria-live="polite">
    {messages.map(({ id, message, kind }) => <div key={id} className="kh-toast" data-kind={kind}>
      <i aria-hidden="true" className={kind === "success" ? "fa-solid fa-circle-check kh-toast-status" : kind === "error" ? "fa-solid fa-circle-exclamation kh-toast-status" : "fa-solid fa-circle-info kh-toast-status"} />{message}
      <button type="button" aria-label="Dismiss notification" className="kh-toast-close" onClick={() => setMessages(items => items.filter(item => item.id !== id))}>×</button>
    </div>)}
  </div>;
}
