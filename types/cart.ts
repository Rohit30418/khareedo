export interface CartItem {
  itemId: number;
  title: string;
  price: number;
  discountPercentage: number;
  thumbnail: string;
  quantity: number;
  status: string;
  date: string;
  id?: string;
  tempid?: string;
}