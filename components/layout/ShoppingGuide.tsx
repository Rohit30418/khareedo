"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

const Chatbot = dynamic(() => import("./chatbot"), { ssr: false });

// The existing shopping assistant is loaded only after the visitor requests it.
export default function ShoppingGuide() {
  const [loaded, setLoaded] = useState(false);
  return loaded ? <Chatbot initiallyOpen /> : <button type="button" className="kh-guide-trigger" onClick={() => setLoaded(true)}>Shopping guide</button>;
}
