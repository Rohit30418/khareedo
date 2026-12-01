import { ProductGridSkeleton, Skeleton } from "@/components/ui/StorefrontSkeleton";
import InnerBanner from "@/common/InnerBanner";
export default function LoadingSearch() {
  return <div className="kh-page"><InnerBanner title="Search products"/><section className="container mx-auto kh-skeleton-page"><Skeleton className="kh-skeleton-button"/><ProductGridSkeleton label="Searching products"/></section></div>;
}
