export default function LoadingProduct() {
  return <div className="container mx-auto px-5 py-12" role="status" aria-label="Loading product details">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
      <div className="aspect-square rounded-3xl bg-gray-200 dark:bg-gray-800" />
      <div className="space-y-6"><div className="h-8 w-3/4 rounded bg-gray-200 dark:bg-gray-800" /><div className="h-5 w-1/3 rounded bg-gray-200 dark:bg-gray-800" /><div className="h-40 rounded bg-gray-200 dark:bg-gray-800" /></div>
    </div>
  </div>;
}
