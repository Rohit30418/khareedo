import React from "react";
import Link from "@/components/ui/StoreLink";

const ErrorPage = () => (
  <div className="kh-empty" aria-labelledby="kh-error-title">
    <div>
      <div className="kh-empty-icon" aria-hidden="true"><i className="fa-solid fa-compass" /></div>
      <p className="kh-kicker">404 / PAGE NOT FOUND</p>
      <h1 id="kh-error-title">Page not found</h1>
      <p>The page may have moved or is no longer available.</p>
      <Link className="kh-pill kh-pill-primary" href="/">Back to Khareedo ↗</Link>
    </div>
  </div>
);
export default ErrorPage;