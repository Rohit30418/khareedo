import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/types/product";

const wishlist = createSlice({
  name: "wishlist",
  initialState: [] as Product[],
  reducers: {
    setWishlist(_state, action: PayloadAction<Product[]>) {
      return action.payload;
    },
    addWishlistItem(state, action: PayloadAction<Product>) {
      if (!state.some((item) => item.id === action.payload.id)) {
        state.unshift(action.payload);
      }
    },
    removeWishlistItem(state, action: PayloadAction<number>) {
      return state.filter((item) => item.id !== action.payload);
    },
    toggleWishlist(state, action: PayloadAction<Product>) {
      const index = state.findIndex((item) => item.id === action.payload.id);
      if (index >= 0) state.splice(index, 1);
      else state.unshift(action.payload);
    },
    clearWishlist() {
      return [];
    },
  },
});

export const {
  setWishlist,
  addWishlistItem,
  removeWishlistItem,
  toggleWishlist,
  clearWishlist,
} = wishlist.actions;

export default wishlist.reducer;
