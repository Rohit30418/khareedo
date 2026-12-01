import { LoadingRegion, Skeleton, ProductCardSkeleton } from "@/components/ui/StorefrontSkeleton";
export default function LoadingCategory() {
  return <LoadingRegion label="Loading collection" className="kh-page kh-listing"><div className="container mx-auto kh-skeleton-page">
    <Skeleton className="kh-skeleton-caption kh-skeleton-half"/>
    <Skeleton className="kh-skeleton-collection-banner"/>
    <div className="kh-skeleton-tabs">{Array.from({length:4},(_,i)=><Skeleton key={i} className="kh-skeleton-button"/>)}</div>
    <div className="kh-listing-heading"><Skeleton className="kh-skeleton-caption kh-skeleton-half"/><Skeleton className="kh-skeleton-sort"/></div>
    <div className="kh-catalog-layout"><aside className="kh-filter-sidebar kh-filter-card kh-skeleton-stack"><Skeleton className="kh-skeleton-heading"/>{Array.from({length:7},(_,i)=><Skeleton key={i} className="kh-skeleton-line"/>)}</aside><div className="kh-product-grid">{Array.from({length:8},(_,i)=><ProductCardSkeleton key={i}/>)}</div></div>
  </div></LoadingRegion>;
}
