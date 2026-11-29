import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import "@/styles/base.css";
import "@/styles/storefront-redesign.css";
import "@/styles/premium-finish.css";
import "@/styles/experience-2026.css";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Chatbot from "@/components/layout/chatbot";
import "@/styles/concierge.css";
import Providers from "./providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
export const metadata: Metadata = {
  title: { default: "Khareedo | Everyday finds", template: "%s | Khareedo" },
  description: "Discover curated tech, home and lifestyle collections in the Khareedo demo storefront.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="min-h-full"><Providers>
      <div className="kh-app-shell">
        <a className="kh-skip-link" href="#main-content">Skip to main content</a>
        <Header /><main id="main-content">{children}</main><Footer /><Chatbot />
      </div>
    </Providers></body>
  </html>;
}
