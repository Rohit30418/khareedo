"use client";
import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

// Native Next.js pending state: no history monkey-patching or fake timers.
function PendingMarker() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden className="kh-navigation-pending" aria-hidden="true"/> : null;
}

export default function StoreLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<PendingMarker/></Link>;
}
