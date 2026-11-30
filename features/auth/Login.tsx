"use client";
import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  return <div className="kh-account-layout">
    <section className="kh-account-intro"><p className="kh-edit-label">KHAREEDO / ACCOUNT</p><h1>Sign in preview.</h1><p>Explore the account interface. Authentication is not connected yet.</p><Link href="/products">Browse as a guest ↗</Link></section>
    <section className="kh-account-form"><h2>Sign in</h2><p>Use sample values only. Nothing is submitted or saved.</p>
      <form onSubmit={event => { event.preventDefault(); setMessage("Form preview complete. No account was authenticated."); event.currentTarget.reset(); }}>
        <label htmlFor="login-email">Sample email</label><input id="login-email" name="email" type="email" placeholder="demo@example.com" required autoComplete="off" />
        <label htmlFor="login-password">Sample password</label>
        <div className="kh-password-field"><input id="login-password" name="password" type={show ? "text" : "password"} required autoComplete="off" /><button type="button" aria-controls="login-password" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>
        <button type="submit" className="kh-pill kh-pill-primary">Preview sign in</button>
        {message && <p role="status">{message}</p>}
      </form>
      <p>New to Khareedo? <Link href="/register">Preview registration</Link></p>
    </section>
  </div>;
}
