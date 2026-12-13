// Plain semantic heading; no animated text or gradient dependency.
export default function Heading({ title, textAlign = "text-center" }: { title: string; textAlign?: string; stagger?: number; duration?: number }) {
  return <h2 className={`mb-6 text-2xl md:text-3xl font-bold ${textAlign}`}>{title}</h2>;
}
