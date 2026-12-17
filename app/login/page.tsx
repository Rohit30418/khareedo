import type { Metadata } from "next";
import Login from "@/features/auth/Login";
export default function LoginPage() { return <Login />; }

export const metadata: Metadata = { title: "Sign in", description: "Preview the sign-in interface without creating a real session.", robots: { index: false, follow: false } };
