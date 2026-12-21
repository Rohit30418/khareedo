import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using the Khareedo portfolio storefront.",
};

export default function TermsPage() {
  return (
    <article className="kh-info">
      <h1>Terms of use</h1>
      <p>
        Khareedo is an educational portfolio storefront. Product listings,
        reviews, availability, and displayed prices come from a demonstration
        catalogue and are not real offers for sale.
      </p>
      <h2>Demo accounts and orders</h2>
      <p>
        You may test account registration, wishlist sync, shopping bag updates,
        and demo order placement. Orders placed on this site do not create a
        binding purchase contract, charge any payment method, or trigger real
        delivery.
      </p>
      <h2>External content</h2>
      <p>
        Catalogue data and product imagery are provided by DummyJSON and remain
        the property of their respective owners.
      </p>
    </article>
  );
}
