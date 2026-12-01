import { LoadingRegion, Skeleton } from "@/components/ui/StorefrontSkeleton";
export default function LoadingProduct() {
  return <LoadingRegion label="Loading product details" className="container mx-auto kh-skeleton-page">
    <Skeleton className="kh-skeleton-caption kh-skeleton-half"/>
    <div className="kh-skeleton-detail">
      <div className="kh-skeleton-stack"><Skeleton className="kh-skeleton-gallery"/><div className="kh-skeleton-thumbnails">{Array.from({length:4},(_,i)=><Skeleton key={i} className="kh-skeleton-thumb"/>)}</div></div>
      <div className="kh-skeleton-stack"><Skeleton className="kh-skeleton-caption"/><Skeleton className="kh-skeleton-heading"/><Skeleton className="kh-skeleton-heading kh-skeleton-short"/><Skeleton className="kh-skeleton-price"/><Skeleton className="kh-skeleton-button"/><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-line kh-skeleton-short"/></div>
    </div>
  </LoadingRegion>;
}
