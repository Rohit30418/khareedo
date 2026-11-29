export default function Loading() {
  return <div className="container mx-auto px-5 py-12" role="status" aria-label="Loading page"><div className="kh-product-grid">{Array.from({length: 6}, (_, i) => <div key={i} className="card-loader" />)}</div></div>;
}
