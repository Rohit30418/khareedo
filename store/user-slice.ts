import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "@/types/cart";

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  providerId: string;
  emailVerified: boolean;
}
interface UserState {
  userData: UserProfile | null;
  myCart: CartItem[];
  myOrder: unknown[];
  ordersLoading: boolean;
  ordersError: string | null;
  isLoggedIn: boolean;
  isauthChecked: boolean;
}
const initialState: UserState = {
  userData: null, myCart: [], myOrder: [], ordersLoading: false,
  ordersError: null, isLoggedIn: false, isauthChecked: true,
};
const userSlice = createSlice({
  name: "userID", initialState,
  reducers: {
    addUserData(state, action: PayloadAction<UserProfile | null>) {
      state.userData = action.payload;
      state.isLoggedIn = Boolean(action.payload?.uid);
      state.isauthChecked = true;
    },
    authResolvedWithoutUser: () => initialState,
    logoutUser: () => initialState,
    myCart(state, action: PayloadAction<CartItem[]>) { state.myCart = action.payload; },
    myOrder(state, action: PayloadAction<unknown[]>) {
      state.myOrder = action.payload; state.ordersLoading = false; state.ordersError = null;
    },
    setOrdersStatus(state, action: PayloadAction<{ loading?: boolean; error?: string | null }>) {
      state.ordersLoading = Boolean(action.payload.loading);
      state.ordersError = action.payload.error ?? null;
    },
  },
});
export const { addUserData, authResolvedWithoutUser, logoutUser, myCart, myOrder, setOrdersStatus } = userSlice.actions;
export default userSlice.reducer;
