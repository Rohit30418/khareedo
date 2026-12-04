import Link from "@/components/ui/StoreLink";

export default function InnerBanner({ title, headingLevel = 1 }: { title?: string; headingLevel?: 1 | 2 }) {
  return <div className="kh-inner-banner"><div className="container mx-auto">
    <nav className="kh-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><span aria-current="page">{title || "Shop"}</span></nav>
    {headingLevel === 1 && <h1>{title || "Shop"}</h1>}
  </div></div>;
}
