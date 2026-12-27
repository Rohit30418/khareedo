"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastMessage } from "@/lib/toast";
export default function ToastHost() {
  const [messages, setMessages] = useState<(ToastMessage & { id: number })[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setMessages((items) => items.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    let sequence = 0;
    const timers = timersRef.current;
    const show = (event: Event) => {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      const id = ++sequence;
      setMessages((items) => {
        const next = [...items, { ...detail, id }];
        if (next.length > 3) {
          for (const evicted of next.slice(0, next.length - 3)) {
            const evictedTimer = timers.get(evicted.id);
            if (evictedTimer !== undefined) {
              clearTimeout(evictedTimer);
              timers.delete(evicted.id);
            }
          }
          return next.slice(-3);
        }
        return next;
      });
      const timer = setTimeout(() => {
        timers.delete(id);
        setMessages((items) => items.filter((item) => item.id !== id));
      }, 3200);
      timers.set(id, timer);
    };
    window.addEventListener("khareedo:toast", show);
    return () => {
      window.removeEventListener("khareedo:toast", show);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);
  return <div className="kh-toast-stack" aria-live="polite">
    {messages.map(({ id, message, kind }) => <div key={id} className="kh-toast" data-kind={kind}>
      <i aria-hidden="true" className={kind === "success" ? "fa-solid fa-circle-check kh-toast-status" : kind === "error" ? "fa-solid fa-circle-exclamation kh-toast-status" : "fa-solid fa-circle-info kh-toast-status"} />{message}
      <button type="button" aria-label="Dismiss notification" className="kh-toast-close" onClick={() => dismiss(id)}>×</button>
    </div>)}
  </div>;
}
