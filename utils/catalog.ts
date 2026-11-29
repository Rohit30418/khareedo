import type { Product } from "@/types/product";
// Pure helpers reused by category filters and Node smoke tests.
export const displayPrice = (item: { price?: number; discountPercentage?: number } | null | undefined) => {
  const base = Math.floor(Number(item?.price || 0) * 85);
  return Math.max(0, Math.floor(base * (1 - Number(item?.discountPercentage || 0) / 100)));
};

export const prettyCategory = (slug: string | undefined) => String(slug || "")
  .replace(/-/g, " ")
  .replace(/\b\w/g, char => char.toUpperCase());

export const filterAndSort = (items: Product[], options: { maxPrice?: number; minRating?: number; sort?: string } = {}) => {
  const { maxPrice = Infinity, minRating = 0, sort = "featured" } = options;
  const filtered = (Array.isArray(items) ? items : [])
    .filter(item => displayPrice(item) <= maxPrice && Number(item.rating || 0) >= minRating);
  if (sort === "price-low") filtered.sort((a, b) => displayPrice(a) - displayPrice(b));
  else if (sort === "price-high") filtered.sort((a, b) => displayPrice(b) - displayPrice(a));
  else if (sort === "rating") filtered.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  return filtered;
};

export const pageNumbers = (page: number, total: number) => {
  if (total < 1) return [];
  if (total <= 7) return Array.from({length:total}, (_, i) => i + 1);
  const range = new Set([1, total]);
  for (let i = Math.max(2, page - 1); i <= Math.min(total - 1, page + 1); i++) range.add(i);
  const ordered = [...range].sort((a, b) => a - b);
  const result: (number | string)[] = [];
  ordered.forEach((n, i) => {
    if (i && n - ordered[i-1] > 1) {
      if (n - ordered[i-1] === 2) result.push(ordered[i-1]+1);
      else result.push("ellipsis-" + i);
    }
    result.push(n);
  });
  return result;
};
