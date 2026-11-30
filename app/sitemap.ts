import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { Menu } from "@/utils/menu-data";
import { slugify } from "@/features/Slugify";
import type { ProductList } from "@/types/product";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteUrl();
  if (!origin) return [];
  const paths = ["/", "/about", "/contact", "/privacy", "/terms", ...Menu.flatMap(group => group.sub.map(category => "/productCategory/" + category))];
  try {
    const res = await fetch("https://dummyjson.com/products?limit=0", { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = (await res.json()) as ProductList;
      for (const item of data.products) {
        const id = btoa(String(item.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
        paths.push(`/${slugify(item.category)}/${slugify(item.title)}/${id}`);
      }
    }
  } catch { /* Retain static and category URLs if the demo catalogue is unavailable. */ }
  return [...new Set(paths)].map(path => ({ url: new URL(path, origin).href }));
}
