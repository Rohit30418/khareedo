import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import "@/styles/base.css";
import "@/styles/storefront-redesign.css";
import "@/styles/premium-finish.css";
import "@/styles/experience-2026.css";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ShoppingGuide from "@/components/layout/ShoppingGuide";
import "@/styles/concierge.css";
import "@/styles/khareedo-design.css";
import Providers from "./providers";

const bodyFont = Inter({ variable: "--kh-body-font", subsets: ["latin"], display: "swap" });
const headingFont = Manrope({ variable: "--kh-heading-font", subsets: ["latin"], display: "swap" });
const themeScript = `try { var t = localStorage.getItem("khareedo:theme"); document.documentElement.dataset.theme = t === "dark" || t === "light" ? t : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); } catch (_) {}`;
export const metadata: Metadata = {
  title: { default: "Khareedo | Everyday finds", template: "%s | Khareedo" },
  description: "Browse electronics, home products and beauty in the Khareedo portfolio storefront.",
  applicationName: "Khareedo",
  metadataBase: siteUrl(),
  openGraph: { type: "website", siteName: "Khareedo", title: "Khareedo — everyday finds", description: "Browse electronics, home products and beauty in a demo storefront." },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning className={`${bodyFont.variable} ${headingFont.variable} h-full antialiased`}>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body className="min-h-full"><Providers>
      <div className="kh-app-shell">
        <a className="kh-skip-link" href="#main-content">Skip to main content</a>
        <Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><ShoppingGuide />
      </div>
    </Providers></body>
  </html>;
}
