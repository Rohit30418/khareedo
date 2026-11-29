"use client";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAppSelector } from "@/store/hooks";
import Link from "next/link";


const categoryKeywords = {
  "mobile-accessories": ["headphones", "earbuds", "charger", "charging", "accessories", "earphones", "speaker"],
  smartphones: ["phone", "phones", "smartphone", "mobile"],
  laptops: ["laptop", "laptops", "computer", "notebook"],
  beauty: ["beauty", "makeup", "lipstick", "cosmetics", "skin", "skincare"],
  fragrances: ["fragrance", "perfume", "scent"],
  groceries: ["grocery", "groceries", "snack", "food", "fruit", "vegetable"],
  furniture: ["sofa", "chair", "furniture", "table", "bed"],
  "home-decoration": ["decor", "lamp", "home", "decoration", "interior"],
  "mens-shoes": ["sneakers", "men shoes", "mens shoes"],
  "womens-bags": ["handbag", "handbags", "purse", "bags"],
  "sports-accessories": ["sports", "fitness", "exercise"],
  vehicle: ["car", "cars", "suv", "vehicle", "automobile"],
  motorcycle: ["motorcycle", "bike", "scooter", "helmet"],
};

const quickChips = [
  { label: "🎧 Tech picks", text: "Show me headphones and accessories" },
  { label: "✨ Beauty", text: "Help me explore beauty products" },
  { label: "🏠 Home finds", text: "I want to explore home decoration" },
];
const welcomeMessage = name => name
  ? "Hey " + name.split(" ")[0] + "! 👋\nI can help you discover products and browse the collections. What are you looking for?"
  : "Hey there! 👋\nI'm your shopping guide. Tell me what you're looking for and I'll help you find a collection.";
const normalized = value => String(value || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const findCategory = value => {
  const phrase = " " + normalized(value) + " ";
  return Object.entries(categoryKeywords).find(([, words]) =>
    words.some(keyword => phrase.includes(" " + keyword + " "))
  )?.[0] || null;
};
const formatINR = value => "₹" + Math.floor(Number(value || 0) * 85).toLocaleString("en-IN");
const plural = value => value.length === 1 ? "option" : "options";

// Render readable emphasis and known internal category paths as React nodes.
// Render external responses only as safe React text nodes, never as raw HTML.
const MessageText = ({ text }) => {
  const parts = String(text || "").split(/(\/productCategory\/[a-z0-9-]+|\*\*[^*]+\*\*|\n)/gi);
  return parts.map((part, index) => {
    if (part === "\n") return <br key={index} />;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (/^\/productCategory\/[a-z0-9-]+$/i.test(part)) {
      return <Link className="kh-chat-inline-link" key={index} href={part}>
        Browse this collection <span aria-hidden="true">↗</span>
      </Link>;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const Avatar = ({ small = false }) => (
  <span className={"kh-chat-avatar" + (small ? " kh-chat-avatar-small" : "")} aria-hidden="true">
    <i className="fa-solid fa-wand-magic-sparkles" />
  </span>
);

const Chatbot = () => {
  const user = useAppSelector(state => state?.user?.userData);
  const name = user?.displayName || "";
  const [isOpen, setIsOpen] = useState(false);
  const [teaserVisible, setTeaserVisible] = useState(false);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const [messages, setMessages] = useState(() => [{ role: "bot", content: welcomeMessage("") }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const aiReady = false;
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const typingRef = useRef(false);

  // The invitation is only a small teaser, never an automatically opened chat.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!teaserDismissed) setTeaserVisible(true);
    }, 3500);
    return () => window.clearTimeout(timeout);
  }, [teaserDismissed]);

  useEffect(() => {
    if (!name) return;
    setMessages(current => current.length === 1
      ? [{role:"bot",content:welcomeMessage(name)}]
      : current);
  }, [name]);


  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onEscape = event => {
      if (event.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages, isTyping, isOpen]);

  const closeChat = () => {
    setIsOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const openChat = () => {
    setIsOpen(true);
    setTeaserDismissed(true);
    setTeaserVisible(false);
  };

  const send = async (override) => {
    const promptText = String(override ?? input).trim();
    if (!promptText || typingRef.current) return;
    typingRef.current = true;
    setMessages(current => [...current, {role:"user",content:promptText}]);
    setInput("");
    setIsTyping(true);

    let detectedCategory = findCategory(promptText);
    let recommended = [];
    if (detectedCategory) {
      try {
        const response = await fetch("https://dummyjson.com/products/category/" + encodeURIComponent(detectedCategory) + "?limit=6");
        if (response.ok) {
          const payload = await response.json();
          recommended = Array.isArray(payload.products) ? payload.products : [];
        }
      } catch {
        // Offline browsing guidance remains available.
      }
    }

    const browsePath = detectedCategory ? "/productCategory/" + detectedCategory : "";
    const suggestions = recommended.slice(0, 3).map(p => p.title + " (" + formatINR(p.price) + ")").join(", ");
    const fallback = detectedCategory
      ? "I found a matching collection for you! " +
        (suggestions ? "Some " + plural(recommended) + " to explore: " + suggestions + ".\n" : "You can explore the products here:\n") + browsePath
      : "I can help with tech, fashion, beauty, home and other collections. What type of product are you interested in?";

    const reply = fallback;
    setMessages(current => [...current, {role:"bot",content:reply}]);
    typingRef.current = false;
    setIsTyping(false);
  };

  const widget = (
    <div className="kh-concierge-root">
      {isOpen && (
        <section className="kh-chat-panel" role="dialog" aria-modal="false" aria-labelledby="kh-concierge-title">
          <header className="kh-chat-top">
            <div className="kh-chat-identity">
              <Avatar />
              <span><strong id="kh-concierge-title">Your shopping guide</strong>
                <small>{aiReady ? "AI-assisted discovery" : "Browse collections with me"}</small>
              </span>
            </div>
            <button type="button" className="kh-chat-close" onClick={closeChat} aria-label="Close shopping chat">
              <i className="fa-solid fa-xmark" aria-hidden="true"/>
            </button>
          </header>
          <div className="kh-chat-intro">
            <span className="kh-chat-eyebrow">A LITTLE HELP, ON DEMAND</span>
            <strong>Good questions.<br/>Great discoveries.</strong>
            <p>Ask about categories, explore the catalogue or discover product ideas.</p>
          </div>
          <div className="kh-chat-messages" ref={scrollRef} role="log" aria-live="polite" aria-label="Chat messages">
            {messages.map((message, index) => (
              <div className={"kh-chat-row " + (message.role === "user" ? "kh-chat-row-user" : "")} key={index}>
                {message.role === "bot" && <Avatar small />}
                <div className={"kh-chat-bubble " + (message.role === "user" ? "kh-chat-bubble-user" : "kh-chat-bubble-bot")}>
                  <MessageText text={message.content}/>
                </div>
              </div>
            ))}
            {messages.length < 3 && !isTyping && (
              <div className="kh-chat-prompts" aria-label="Suggested questions">
                {quickChips.map(chip => (
                  <button type="button" key={chip.label} onClick={() => send(chip.text)}>{chip.label} <span aria-hidden="true">↗</span></button>
                ))}
              </div>
            )}
            {isTyping && (
              <div className="kh-chat-row">
                <Avatar small/>
                <div className="kh-chat-typing" aria-label="Preparing a reply" role="status">
                  <i/><i/><i/>
                </div>
              </div>
            )}
          </div>
          <form className="kh-chat-composer" onSubmit={event => {event.preventDefault();send();}}>
            <label className="kh-visually-hidden" htmlFor="kh-chat-query">Ask a question about products</label>
            <div className="kh-chat-composer-row">
              <input ref={inputRef} id="kh-chat-query" value={input} maxLength={500}
                onChange={event => setInput(event.target.value)}
                placeholder="Ask me anything about products…" disabled={isTyping}/>
              <button type="submit" disabled={!input.trim() || isTyping} aria-label="Send chat message">
                <i className="fa-solid fa-arrow-up" aria-hidden="true"/>
              </button>
            </div>
            <p>Demo assistant · Third-party AI may process messages when available.</p>
          </form>
        </section>
      )}
      {!isOpen && (
        <div className="kh-chat-launch-area">
          {teaserVisible && !teaserDismissed && (
            <div className="kh-chat-teaser" aria-label="Have a question? Click the chat icon to talk now.">
              <div className="kh-chat-teaser-copy"><strong>Have a question?</strong><span>I'm here. Let's talk ✨</span></div>
              <button type="button" aria-label="Dismiss chat invitation"
                onClick={() => {setTeaserVisible(false);setTeaserDismissed(true);}}>
                <i className="fa-solid fa-xmark" aria-hidden="true"/>
              </button>
            </div>
          )}
          <button type="button" ref={launcherRef} className="kh-chat-launcher"
            aria-label="Open shopping guide chat" aria-expanded={false} onClick={openChat}>
            <span className="kh-chat-launcher-shine" aria-hidden="true"/>
            <i className="fa-regular fa-comment-dots" aria-hidden="true"/>
            <span className="kh-chat-launch-ping" aria-hidden="true"/>
          </button>
          <span className="kh-chat-launch-caption" aria-hidden="true">ASK US</span>
        </div>
      )}
    </div>
  );

  // Portal escapes sticky header stacking contexts, transforms and overflow clipping.
  return createPortal(widget, document.body);
};

export default Chatbot;
