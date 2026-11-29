"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="kh-empty" role="alert"><div><h2>Something went wrong</h2><p>Please try loading this page again.</p><button type="button" onClick={reset} className="kh-pill kh-pill-primary">Try again</button></div></section>;
}
