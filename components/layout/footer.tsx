import Link from "next/link";

export default function Footer() {
  return <footer className="kh-footer">
    <div className="container mx-auto px-5">
      <div className="kh-footer-main">
        <div><Link href="/" className="kh-footer-brand">khareedo<span>.</span></Link><p className="mt-4 max-w-sm">A Next.js portfolio storefront. Explore the catalogue, compare products and try the shopping bag without making a real purchase.</p></div>
        <div><h3>Shop</h3><nav className="kh-links" aria-label="Shop links"><Link href="/productCategory/mobile-accessories">Accessories</Link><Link href="/productCategory/smartphones">Smartphones</Link><Link href="/productCategory/beauty">Beauty</Link><Link href="/productCategory/home-decoration">Home &amp; living</Link><Link href="/wishlist">Wishlist</Link></nav></div>
        <div><h3>Project information</h3><nav className="kh-links" aria-label="Project information"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/order">Order preview</Link></nav></div>
      </div>
      <div className="kh-footer-bottom"><span>Khareedo · Independent portfolio project</span><span>Designed &amp; developed by Rohit Pant</span></div>
    </div>
  </footer>;
}
