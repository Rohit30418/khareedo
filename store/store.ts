import { configureStore } from "@reduxjs/toolkit";
import user from "./user-slice";
import color from "./color-slice";
import wishlist from "./wishlist-slice";

export const makeStore = () => configureStore({ reducer: { user, color, wishlist } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
