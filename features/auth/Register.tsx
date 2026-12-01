"use client";
import { useState } from "react";
import Link from "@/components/ui/StoreLink";

export default function Register() {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return <div className="kh-account-layout">
    <section className="kh-account-intro"><p className="kh-edit-label">KHAREEDO / ACCOUNT</p><h1>Create account preview.</h1><p>Try the registration interface using sample details. No account will be created.</p><Link href="/products">Continue as a guest ↗</Link></section>
    <section className="kh-account-form"><h2>Registration</h2><p>Use fictional details only; nothing is transmitted or stored.</p>
      <form onSubmit={event => { event.preventDefault(); const password = event.currentTarget.querySelector<HTMLInputElement>("#sample-password")?.value; const confirm = event.currentTarget.querySelector<HTMLInputElement>("#sample-confirm")?.value; if (password !== confirm) {setError("Sample passwords do not match.");setMessage("");return;} setError("");setMessage("Registration preview complete. No account was created.");event.currentTarget.reset(); }}>
        <label htmlFor="sample-name">Sample name</label><input id="sample-name" placeholder="Demo Shopper" required autoComplete="off" />
        <label htmlFor="sample-email">Sample email</label><input id="sample-email" type="email" placeholder="demo@example.com" required autoComplete="off" />
        <label htmlFor="sample-password">Sample password (8 characters minimum)</label>
        <div className="kh-password-field"><input id="sample-password" type={show ? "text" : "password"} minLength={8} required autoComplete="new-password" /><button type="button" aria-controls="sample-password" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>
        <label htmlFor="sample-confirm">Confirm sample password</label><input id="sample-confirm" type={show ? "text" : "password"} minLength={8} required autoComplete="new-password" aria-invalid={Boolean(error)} aria-describedby={error ? "register-error" : undefined} />
        {error && <p id="register-error" role="alert">{error}</p>}
        <button type="submit" className="kh-pill kh-pill-primary">Preview registration</button>
        {message && <p role="status">{message}</p>}
      </form>
      <p>Already exploring an account? <Link href="/login">Sign in preview</Link></p>
    </section>
  </div>;
}
