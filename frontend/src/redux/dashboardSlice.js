import { createSlice } from "@reduxjs/toolkit";

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    customer: null,
    admin: null,
  },
  reducers: {
    setDashboardData: (state, action) => {
      state[action.payload.scope] = action.payload.dashboard;
    },
  },
});

export const { setDashboardData } = dashboardSlice.actions;
export default dashboardSlice.reducer;
