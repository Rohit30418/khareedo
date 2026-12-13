import Link from "@/components/ui/StoreLink";
import BrandLogo from "./BrandLogo";
export default function Footer() {
  return <footer className="kh-footer"><div className="container mx-auto px-5">
    <div className="kh-footer-main">
      <div><BrandLogo /><p>Electronics, fashion, home and beauty. Discover your next favourite.</p></div>
      <div><h3>Shop</h3><nav className="kh-links" aria-label="Shop links"><Link href="/productCategory/mobile-accessories">Accessories</Link><Link href="/productCategory/smartphones">Electronics</Link><Link href="/productCategory/womens-bags">Women</Link><Link href="/productCategory/mens-watches">Men</Link><Link href="/productCategory/home-decoration">Home &amp; living</Link></nav></div>
      <div><h3>Your account</h3><nav className="kh-links" aria-label="Account links"><Link href="/login">Sign in</Link><Link href="/wishlist">Wishlist</Link><Link href="/cart">Shopping bag</Link><Link href="/order">Orders</Link></nav></div>
      <div><h3>Khareedo</h3><nav className="kh-links" aria-label="Information"><Link href="/about">About us</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav></div>
    </div>
    <div className="kh-footer-bottom"><span>© Khareedo · Designed and developed by <a className="kh-developer-credit" href="https://rohitpant.in/" target="_blank" rel="noopener noreferrer">Rohit Pant <span aria-hidden="true">↗</span></a></span><span>Demo catalogue · Orders and payments are not processed.</span></div>
  </div></footer>;
}
