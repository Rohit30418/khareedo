import Image from "next/image";

export default function LazyImg({ src, className, alt }: { src: string; className?: string; alt: string }) {
  return <Image src={src} className={className} alt={alt} width={400} height={400} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />;
}
