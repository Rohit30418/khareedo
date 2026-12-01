"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import ChatIcon from "./ChatIcon";

const Chatbot = dynamic(() => import("./chatbot"), {
  ssr: false,
  loading: () => <button type="button" className="kh-chat-launcher kh-guide-trigger" disabled aria-label="Loading shopping assistant" aria-busy="true"><ChatIcon/><span className="kh-chat-spinner"/></button>,
});

export default function ShoppingGuide() {
  const [loaded, setLoaded] = useState(false);
  return loaded ? <Chatbot initiallyOpen/> : <button type="button" className="kh-chat-launcher kh-guide-trigger" aria-label="Open shopping assistant" aria-haspopup="dialog" onClick={() => setLoaded(true)}><ChatIcon/></button>;
}
