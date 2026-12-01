import { ProductGridSkeleton, Skeleton } from "@/components/ui/StorefrontSkeleton";
export default function Loading() {
  return <div className="container mx-auto kh-skeleton-page"><Skeleton className="kh-skeleton-heading kh-skeleton-half"/><ProductGridSkeleton /></div>;
}
