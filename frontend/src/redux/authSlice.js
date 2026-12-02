import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null,
    role: null,
    status: "checking",
    error: "",
  },

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.role = action.payload.role;
      state.status = "authenticated";
      state.error = "";
    },

    logout: (state) => {
      state.user = null;
      state.role = null;
      state.status = "unauthenticated";
      state.error = "";
    },

    setAuthError: (state, action) => {
      state.user = null;
      state.role = null;
      state.status = "error";
      state.error = action.payload;
    },
  },
});

export const { setUser, logout, setAuthError } = authSlice.actions;

export default authSlice.reducer;
