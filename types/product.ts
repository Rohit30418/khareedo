export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  discountPercentage: number;
  thumbnail: string;
  images: string[];
  rating: number;
  description: string;
  stock: number;
  brand?: string;
  [key: string]: unknown;
}
export interface ProductList {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
