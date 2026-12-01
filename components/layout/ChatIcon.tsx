export default function ChatIcon({ kind = "chat", size = 24 }: { kind?: "chat" | "close" | "send"; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {kind === "chat" ? <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.7-4.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h9M8 14h6"/></> : kind === "close" ? <path d="m6 6 12 12M18 6 6 18"/> : <><path d="m3 3 18 9-18 9 4-9-4-9Z"/><path d="M7 12h14"/></>}
  </svg>;
}
