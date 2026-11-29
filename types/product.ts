export interface ProductReview { rating: number; comment: string; date: string; reviewerName: string; reviewerEmail?: string; }
export interface Product {
  id: number; title: string; category: string; price: number; discountPercentage: number;
  thumbnail: string; images: string[]; rating: number; description: string; stock: number;
  brand?: string; sku?: string; availabilityStatus?: string; warrantyInformation?: string;
  shippingInformation?: string; weight?: number; dimensions?: { width: number; height: number; depth: number };
  reviews?: ProductReview[];
}
export interface ProductList { products: Product[]; total: number; skip: number; limit: number; }
