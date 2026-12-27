"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/ui/StoreLink";
import { displayPrice, prettyCategory } from "@/utils/catalog";
import { slugify } from "@/features/Slugify";
import type { Product } from "@/types/product";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import ChatIcon from "./ChatIcon";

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


const quickChips = ["Headphones", "Beauty products", "Home decor"];
type ChatLink = { label: string; href: string };
type ChatMessage = { role: "bot" | "user"; content: string; links?: ChatLink[]; products?: Product[] };

function findCategory(value: string) {
  const phrase = " " + value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim() + " ";
  return Object.entries(categoryKeywords).find(([, words]) => words.some(word => phrase.includes(" " + word + " ")))?.[0];
}
function productPath(product: Product) {
  const id = btoa(String(product.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  return `/${slugify(product.category)}/${slugify(product.title)}/${id}`;
}

export default function Chatbot({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const mounted = useIsHydrated();
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "bot", content: "What are you shopping for? I can help you find products and collections." }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      requestRef.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (!mounted || !isOpen) return;
    // Avoid bringing up the mobile keyboard until the shopper taps the input.
    closeRef.current?.focus({preventScroll:true});
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setIsOpen(false); requestAnimationFrame(() => launcherRef.current?.focus()); }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [mounted, isOpen]);
  useEffect(() => {
    if (isOpen && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, isOpen, mounted]);

  function closeChat() {
    setIsOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }
  async function send(override?: string) {
    const query = (override ?? input).trim().slice(0, 500);
    if (!query || pending.current) return;
    pending.current = true;
    setInput("");
    setMessages(items => [...items, {role:"user", content:query}]);
    setIsTyping(true);
    let reply: ChatMessage | null = null;
    try {
      const normalized = query.toLowerCase();
      const category = findCategory(query);
      const searchHref = "/search?q=" + encodeURIComponent(query);
      if (/\b(?:cart|shopping bag|basket)\b/.test(normalized)) {
        reply = {role:"bot",content:"Review items and quantities in your shopping bag.",links:[{label:"Open shopping bag",href:"/cart"}]};
      } else if (/\b(?:wishlist|saved|favourites|favorites)\b/.test(normalized)) {
        reply = {role:"bot",content:"Find your saved products here.",links:[{label:"Open wishlist",href:"/wishlist"}]};
      } else if (/\b(?:order|orders|delivery|shipping|payment|refund|return)\b/.test(normalized) && !category) {
        reply = {role:"bot",content:"You can review your bag, place a demo order, and track or cancel orders from your orders page (no real payments are charged).",links:[{label:"View orders",href:"/order"},{label:"Open shopping bag",href:"/cart"}]};
      } else {
        const controller = new AbortController();
        requestRef.current = controller;
        let timedOut = false;
        const timeout = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, 8000);
        const url = category ? "https://dummyjson.com/products/category/" + encodeURIComponent(category) + "?limit=3" : "https://dummyjson.com/products/search?" + new URLSearchParams({q:query,limit:"3"});
        const href = category ? "/productCategory/" + category : searchHref;
        try {
          const response = await fetch(url, {signal:controller.signal});
          if (!response.ok) throw new Error("Catalogue unavailable");
          const data = await response.json();
          const products: Product[] = Array.isArray(data.products) ? data.products.slice(0,3) : [];
          reply = {role:"bot",content:products.length ? (category ? "Explore " + prettyCategory(category).toLowerCase() + ":" : "Matching products:") : "No products found. Try a different product name.",products,links:[{label:category ? "Browse collection" : "View search results",href}]};
        } catch (error) {
          const isAbort =
            (error instanceof DOMException || error instanceof Error) &&
            error.name === "AbortError";
          if ((isAbort && !timedOut) || unmountedRef.current) {
            return;
          }
          reply = {
            role: "bot",
            content: timedOut
              ? "The catalogue search timed out. Please try again or browse directly."
              : "Product suggestions are unavailable right now. You can still browse the catalogue.",
            links: [{label:category ? "Browse collection" : "Search products",href}],
          };
        } finally {
          clearTimeout(timeout);
          if (requestRef.current === controller) {
            requestRef.current = null;
          }
        }
      }
      if (!unmountedRef.current && reply) {
        const nextReply = reply;
        setMessages(items => [...items, nextReply]);
      }
    } finally {
      pending.current = false;
      if (!unmountedRef.current) {
        setIsTyping(false);
      }
    }
  }

  if (!mounted) return null;
  return createPortal(<div className="kh-concierge-root">
    {isOpen ? <section id="kh-shopping-chat" className="kh-chat-panel" role="dialog" aria-modal="false" aria-labelledby="kh-concierge-title">
      <header className="kh-chat-top">
        <div className="kh-chat-identity"><span className="kh-chat-avatar"><ChatIcon size={21}/></span><div><strong id="kh-concierge-title">Shopping assistant</strong><small>Product search &amp; shopping help</small></div></div>
        <button ref={closeRef} type="button" className="kh-chat-close" onClick={closeChat} aria-label="Close shopping assistant"><ChatIcon kind="close" size={20}/></button>
      </header>
      <div className="kh-chat-messages" ref={scrollRef} role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((message,index) => <div key={index} className={"kh-chat-row" + (message.role === "user" ? " kh-chat-row-user" : "")}>
          {message.role === "bot" && <span className="kh-chat-avatar kh-chat-avatar-small"><ChatIcon size={16}/></span>}
          <div className={"kh-chat-bubble " + (message.role === "bot" ? "kh-chat-bubble-bot" : "kh-chat-bubble-user")}>
            <p>{message.content}</p>
            {!!message.products?.length && <div className="kh-chat-products">{message.products.map(product => <Link key={product.id} href={productPath(product)} onClick={closeChat}><span>{product.title}</span><strong>₹{displayPrice(product).toLocaleString("en-IN")}</strong><span aria-hidden="true">›</span></Link>)}</div>}
            {message.links?.map(link => <Link key={link.href} className="kh-chat-inline-link" href={link.href} onClick={closeChat}>{link.label}<span aria-hidden="true">↗</span></Link>)}
          </div>
        </div>)}
        {messages.length === 1 && <div className="kh-chat-prompts" aria-label="Suggested searches">{quickChips.map(chip => <button type="button" key={chip} onClick={() => send(chip)}>{chip}</button>)}</div>}
        {isTyping && <div className="kh-chat-row"><span className="kh-chat-avatar kh-chat-avatar-small"><ChatIcon size={16}/></span><div className="kh-chat-typing" role="status"><span className="sr-only">Finding products</span><i/><i/><i/></div></div>}
      </div>
      <div className="kh-chat-shortcuts" aria-label="Shopping shortcuts"><Link href="/cart" onClick={closeChat}>Shopping bag</Link><Link href="/wishlist" onClick={closeChat}>Wishlist</Link><Link href="/order" onClick={closeChat}>Orders</Link></div>
      <form className="kh-chat-composer" onSubmit={event => {event.preventDefault();void send();}}>
        <label className="sr-only" htmlFor="kh-chat-query">Find products</label>
        <div className="kh-chat-composer-row"><input ref={inputRef} id="kh-chat-query" value={input} maxLength={500} onChange={event=>setInput(event.target.value)} placeholder="Find a product…" autoComplete="off"/><button type="submit" disabled={!input.trim() || isTyping} aria-label="Send message"><ChatIcon kind="send" size={18}/></button></div>
        <p>Automated catalogue guide</p>
      </form>
    </section> : <button type="button" ref={launcherRef} className="kh-chat-launcher kh-guide-trigger" aria-label="Open shopping assistant" aria-haspopup="dialog" onClick={()=>setIsOpen(true)}><ChatIcon/></button>}
  </div>,document.body);
}
