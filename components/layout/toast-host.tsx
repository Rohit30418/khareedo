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
  return <div className="fixed bottom-5 left-5 z-[9999] grid gap-2" aria-live="polite">
    {messages.map(({ id, message, kind }) => <div key={id} className="rounded-lg bg-white border border-gray-200 shadow-lg px-4 py-3 text-sm text-gray-900">
      <i aria-hidden="true" className={kind === "success" ? "fa-solid fa-circle-check text-green-600 mr-2" : kind === "error" ? "fa-solid fa-circle-exclamation text-red-600 mr-2" : "fa-solid fa-circle-info text-blue-600 mr-2"} />{message}
      <button type="button" aria-label="Dismiss notification" className="ml-3" onClick={() => setMessages(items => items.filter(item => item.id !== id))}>×</button>
    </div>)}
  </div>;
}
