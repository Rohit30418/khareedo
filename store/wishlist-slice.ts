import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/types/product";

const wishlist = createSlice({
  name: "wishlist",
  initialState: [] as Product[],
  reducers: {
    toggleWishlist(state, action: PayloadAction<Product>) {
      const index = state.findIndex(item => item.id === action.payload.id);
      if (index >= 0) state.splice(index, 1);
      else state.push(action.payload);
    },
  },
});
export const { toggleWishlist } = wishlist.actions;
export default wishlist.reducer;
