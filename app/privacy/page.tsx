import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Khareedo handles browser storage, sessions, and catalogue data.",
};

export default function PrivacyPage() {
  return (
    <article className="kh-info">
      <h1>Privacy policy</h1>
      <p>
        Khareedo is a portfolio e-commerce application designed to demonstrate
        end-to-end shopping workflows without collecting real payment details.
      </p>
      <h2>Browser storage and sessions</h2>
      <p>
        For guests, shopping bag items and wishlist saves are stored locally in
        your browser alongside your light/dark theme preference. When you sign in,
        an HttpOnly session cookie authenticates your account so your cart,
        wishlist, saved addresses, and orders sync with your account.
      </p>
      <h2>Catalogue and demo payments</h2>
      <p>
        Product listings, pricing, and imagery are sourced from the public
        DummyJSON catalogue. Checkout records only your selected payment method
        label (Cash on delivery, UPI, or Card) and never requests or stores real
        card numbers or UPI credentials.
      </p>
      <h2>Questions</h2>
      <p>
        For questions about this project, visit the{" "}
        <a
          href="https://github.com/Rohit30418/khareedo"
          target="_blank"
          rel="noopener noreferrer"
        >
          Khareedo GitHub repository
        </a>
        .
      </p>
    </article>
  );
}
