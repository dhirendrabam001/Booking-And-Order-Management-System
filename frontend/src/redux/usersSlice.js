import { createSlice } from "@reduxjs/toolkit";
import { logout, setUser } from "./authSlice";

const initialState = {
  adminUsers: [],
  pagination: null,
  summary: {
    totalUsers: 0,
    customers: 0,
    administrators: 0,
  },
};

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setAdminUsers: (state, action) => {
      state.adminUsers = action.payload.users;
      state.pagination = action.payload.pagination;
      state.summary = action.payload.summary;
    },
    clearAdminUsers: (state) => {
      state.adminUsers = [];
      state.pagination = null;
      state.summary = initialState.summary;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, (state) => {
        state.adminUsers = [];
        state.pagination = null;
        state.summary = initialState.summary;
      })
      .addCase(setUser, (state) => {
        state.adminUsers = [];
        state.pagination = null;
        state.summary = initialState.summary;
      });
  },
});

export const { setAdminUsers, clearAdminUsers } = usersSlice.actions;
export default usersSlice.reducer;
