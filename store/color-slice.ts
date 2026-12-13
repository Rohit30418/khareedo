import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
const slice = createSlice({ name: "color", initialState: { color: "#000000" },
  reducers: { addColor(state, action: PayloadAction<string>) { state.color = action.payload; } }
});
export const { addColor } = slice.actions;
export default slice.reducer;
