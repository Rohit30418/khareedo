import React from "react";
import Link from "next/link";

const ErrorPage = () => (
  <div className="kh-empty" aria-labelledby="kh-error-title">
    <div>
      <div className="kh-empty-icon" aria-hidden="true"><i className="fa-solid fa-compass" /></div>
      <p className="kh-kicker">404 / PAGE NOT FOUND</p>
      <h1 id="kh-error-title">Looks like we took a wrong turn.</h1>
      <p>That page doesn't exist in this storefront demo. Head back to the catalogue to keep exploring.</p>
      <Link className="kh-pill kh-pill-primary" href="/">Back to Khareedo ↗</Link>
    </div>
  </div>
);
export default ErrorPage;