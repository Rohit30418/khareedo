import Link from "next/link";
export default function BrandLogo({ className = "" }: { className?: string }) {
  return <Link href="/" aria-label="Khareedo home" className={`kh-brand ${className}`}>khareedo<span>.</span></Link>;
}
