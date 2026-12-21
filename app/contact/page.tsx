import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to share feedback on the Khareedo portfolio project.",
};

export default function ContactPage() {
  return (
    <article className="kh-info">
      <h1>Contact</h1>
      <p>
        Khareedo is a full-stack e-commerce portfolio project built by Rohit Pant,
        not a commercial retail store. Real shipping and billing enquiries are not
        handled here.
      </p>
      <h2>Project feedback</h2>
      <p>
        Explore the source code or open an issue on{" "}
        <a
          href="https://github.com/Rohit30418/khareedo"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub (Rohit30418/khareedo)
        </a>
        . You can also connect via{" "}
        <a
          href="https://rohitpant.in/"
          target="_blank"
          rel="noopener noreferrer"
        >
          rohitpant.in
        </a>
        .
      </p>
      <p>
        Please do not submit real payment credentials or sensitive personal
        information through demo forms.
      </p>
    </article>
  );
}
