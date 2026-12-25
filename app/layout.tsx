import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import type { ReactNode } from "react";
import { Inter, Lora } from "next/font/google";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import HeaderWrapper from "@/components/layout/HeaderWrapper";
import Footer from "@/components/layout/footer";
import ShoppingGuide from "@/components/layout/ShoppingGuide";
import "@/styles/concierge.css";
import "@/styles/khareedo-design.css";
import Providers from "./providers";
import { CartProvider } from "./context/cartContext";
import { getCurrentUser } from "@/lib/auth";

const bodyFont = Inter({ variable: "--kh-body-font", subsets: ["latin"], display: "swap" });
const headingFont = Lora({ variable: "--kh-heading-font", subsets: ["latin"], display: "swap" });
const themeScript = `try { var t = localStorage.getItem("khareedo:theme"); document.documentElement.dataset.theme = t === "dark" || t === "light" ? t : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.classList.toggle("dark", document.documentElement.dataset.theme === "dark"); } catch (_) {}`;
export const metadata: Metadata = {
  title: { default: "Khareedo | Everyday finds", template: "%s | Khareedo" },
  description: "Shop electronics, fashion, home essentials and beauty at Khareedo.",
  applicationName: "Khareedo",
  metadataBase: siteUrl(),
  openGraph: { type: "website", siteName: "Khareedo", title: "Khareedo — everyday finds", description: "Explore electronics, fashion, home and beauty." },
};
export default async function RootLayout({ children }: { children: ReactNode }) {
  const userInfo = await getCurrentUser();
   
   console.log("layout user found:", Boolean(userInfo));
  return <html lang="en" suppressHydrationWarning className={`${bodyFont.variable} ${headingFont.variable} h-full antialiased`}>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body className="min-h-full">
      <CartProvider isLoggedIn={Boolean(userInfo)} initialCount={0}>
      <Providers isLoggedIn={Boolean(userInfo)}>
      <div className="kh-app-shell">
        <div className="kh-navigation-progress" role="status" aria-label="Loading page"><span aria-hidden="true"/><span className="sr-only">Loading page</span></div>
        <a className="kh-skip-link" href="#main-content">Skip to main content</a>
        <HeaderWrapper userInfo={userInfo} /><main id="main-content" tabIndex={-1}><div className="kh-inner-navigation-loader" role="status" aria-label="Loading next page"><span className="kh-page-loader-ring" aria-hidden="true"/><span className="sr-only">Loading next page</span></div>{children}</main><Footer /><ShoppingGuide />
      </div>
    </Providers>
    </CartProvider>
    </body>
  </html>;
}
