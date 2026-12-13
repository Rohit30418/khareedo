import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
export default function robots(): MetadataRoute.Robots {
  const url = siteUrl();
  if (!url) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/cart", "/wishlist", "/payment", "/order", "/login", "/register", "/thanks", "/search"] }, sitemap: new URL("/sitemap.xml", url).href };
}
