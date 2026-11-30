import type { Metadata } from "next";
import Login from "@/features/auth/Login";
export default function LoginPage() { return <Login />; }

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
