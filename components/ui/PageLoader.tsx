export default function PageLoader({ label = "Loading page" }: { label?: string }) {
  return <div className="kh-page-loader" role="status" aria-label={label}>
    <span className="kh-page-loader-ring" aria-hidden="true"/>
    <span className="sr-only">{label}</span>
  </div>;
}
