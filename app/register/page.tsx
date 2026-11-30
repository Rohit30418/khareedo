import type { Metadata } from "next";
import Register from "@/features/auth/Register";
export default function RegisterPage() { return <Register />; }

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: false } };
