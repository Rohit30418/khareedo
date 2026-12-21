import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Khareedo",
  description: "The architecture and features behind the Khareedo full-stack storefront.",
};

export default function AboutPage() {
  return (
    <article className="kh-info">
      <h1>About Khareedo</h1>
      <p>
        Khareedo is a full-stack e-commerce portfolio project built by Rohit Pant
        with Next.js App Router, TypeScript, Tailwind CSS, Redux Toolkit, Zod, and
        Prisma.
      </p>
      <h2>What you can try</h2>
      <p>
        Browse and filter the DummyJSON catalogue, search products, inspect
        detailed product pages with live quantity updates, save items to your
        wishlist, manage your shopping bag as a guest or signed-in shopper, place
        demo orders with saved shipping addresses, track order progress, and
        cancel eligible orders.
      </p>
      <h2>Demo checkout notice</h2>
      <p>
        Product listings and checkout are for demonstration purposes. No real
        payments are charged and no physical shipments are dispatched.
      </p>
      <p>
        <a
          href="https://github.com/Rohit30418/khareedo"
          target="_blank"
          rel="noopener noreferrer"
        >
          View the project on GitHub
        </a>
        .
      </p>
    </article>
  );
}
