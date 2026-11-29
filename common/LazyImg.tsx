export default function LazyImg({ src, className, alt }: { src: string; className?: string; alt: string }) {
  return <img src={src} className={className} alt={alt} loading="lazy" decoding="async" />;
}
