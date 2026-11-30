import React from "react";
import Link from "next/link";

const InnerBanner = ({ title, headingLevel = 1 }: { title?: string; headingLevel?: 1 | 2 }) => (
  <section className="kh-inner-banner" aria-label="Page heading">
    <div className="container mx-auto px-5">
      {headingLevel === 1 ? <h1>{title || "Explore Khareedo"}</h1> : <p className="kh-kicker">Product details</p>}
      <nav className="kh-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <i className="fa-solid fa-chevron-right text-[10px]" aria-hidden="true" />
        <span aria-current="page">{title || "Shop"}</span>
      </nav>
    </div>
  </section>
);
export default InnerBanner;