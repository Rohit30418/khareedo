// Set the canonical public HTTPS origin at deployment; never invent a domain.
export function siteUrl(): URL | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "");
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? new URL(url.origin) : undefined;
  } catch { return undefined; }
}
