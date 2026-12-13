import type { ReactNode } from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`kh-skeleton ${className}`} />;
}

export function LoadingRegion({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <div role="status" aria-label={label} className={`kh-loading-region ${className}`}><span className="sr-only">{label}</span><div aria-hidden="true">{children}</div></div>;
}

export function ProductCardSkeleton() {
  return <article className="kh-card kh-skeleton-card" aria-hidden="true">
    <Skeleton className="kh-skeleton-card-image" />
    <div className="kh-card-info">
      <Skeleton className="kh-skeleton-caption" />
      <Skeleton className="kh-skeleton-line" />
      <Skeleton className="kh-skeleton-line kh-skeleton-short" />
      <Skeleton className="kh-skeleton-caption" />
      <Skeleton className="kh-skeleton-price" />
    </div>
    <div className="kh-card-cta"><Skeleton className="kh-skeleton-button" /></div>
  </article>;
}

export function ProductGridSkeleton({ count = 8, label = "Loading products", className = "kh-product-grid" }: { count?: number; label?: string; className?: string }) {
  return <LoadingRegion label={label}><div className={className}>{Array.from({ length: count }, (_, index) => <ProductCardSkeleton key={index} />)}</div></LoadingRegion>;
}

export function HeroSkeleton() {
  return <LoadingRegion label="Loading featured collection"><div className="kh-edit-hero container mx-auto">
    <div className="kh-edit-copy kh-skeleton-stack"><Skeleton className="kh-skeleton-caption"/><Skeleton className="kh-skeleton-heading"/><Skeleton className="kh-skeleton-heading kh-skeleton-short"/><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-line kh-skeleton-short"/><Skeleton className="kh-skeleton-button kh-skeleton-half"/></div>
    <div className="kh-edit-visual"><Skeleton className="kh-skeleton-hero-image"/><div className="kh-edit-caption"><Skeleton className="kh-skeleton-line kh-skeleton-half"/><Skeleton className="kh-skeleton-circle"/></div></div>
  </div></LoadingRegion>;
}

export function HomeBodySkeleton() {
  return <LoadingRegion label="Loading categories and featured products" className="container mx-auto">
    <div className="kh-edit-section"><div className="kh-edit-section-head"><h2>Shop by category</h2></div><div className="kh-edit-collections">{Array.from({length:6},(_,i)=><div className="kh-skeleton-stack" key={i}><Skeleton className="kh-skeleton-category"/><Skeleton className="kh-skeleton-line kh-skeleton-short"/></div>)}</div></div>
    <div className="kh-edit-section"><div className="kh-edit-section-head"><h2>Featured products</h2></div><div className="kh-product-grid">{Array.from({length:8},(_,i)=><ProductCardSkeleton key={i}/>)}</div></div>
  </LoadingRegion>;
}

export function CartSkeleton() {
  return <LoadingRegion label="Loading your shopping bag" className="container mx-auto kh-skeleton-page">
    <Skeleton className="kh-skeleton-heading kh-skeleton-half"/>
    <div className="kh-skeleton-cart-layout"><div className="kh-skeleton-stack">{Array.from({length:2},(_,i)=><div className="kh-cart-row kh-skeleton-cart-row" key={i}><Skeleton className="kh-skeleton-cart-image"/><div className="kh-skeleton-stack"><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-price"/><Skeleton className="kh-skeleton-button kh-skeleton-half"/></div></div>)}</div>
    <div className="kh-cart-summary kh-skeleton-stack"><Skeleton className="kh-skeleton-heading"/><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-line"/><Skeleton className="kh-skeleton-price"/><Skeleton className="kh-skeleton-button"/></div></div>
  </LoadingRegion>;
}

export function CheckoutSkeleton() {
  return <LoadingRegion label="Loading checkout" className="kh-skeleton-stack"><Skeleton className="kh-skeleton-button"/>{Array.from({length:3},(_,i)=><Skeleton key={i} className="kh-skeleton-button"/>)}<Skeleton className="kh-skeleton-button kh-skeleton-half"/></LoadingRegion>;
}
