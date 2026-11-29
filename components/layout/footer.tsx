import Link from "next/link";
const Footer = () => (
  <footer className="kh-footer">
    <div className="container mx-auto px-5">
      <div className="kh-footer-main">
        <div>
          <Link href="/" className="kh-footer-brand">Kharee<span>do.</span></Link>
          <p className="mt-5 max-w-sm text-sm">
            An independently developed e-commerce demo featuring responsive shopping screens,
            product discovery and account-based cart workflows. No real card charges are processed.
          </p>
        </div>
        <div>
          <h3>Browse</h3>
          <nav className="kh-links" aria-label="Footer shop links">
            <Link href="/productCategory/mobile-accessories">Accessories</Link>
            <Link href="/productCategory/smartphones">Smartphones</Link>
            <Link href="/productCategory/beauty">Beauty</Link>
            <Link href="/productCategory/home-decoration">Home</Link>
          </nav>
        </div>
        <div>
          <h3>Your account</h3>
          <nav className="kh-links" aria-label="Footer account links">
            <Link href="/login">Sign in</Link>
            <Link href="/register">Create account</Link>
            <Link href="/cart">Your cart</Link>
            <Link href="/order">Orders</Link>
          </nav>
        </div>
      </div>
      <div className="kh-footer-bottom">
        <span>© {new Date().getFullYear()} Khareedo — demo storefront.</span>
        <span className="kh-devnote">Designed & developed by Rohit Pant</span>
      </div>
    </div>
  </footer>
);
export default Footer;