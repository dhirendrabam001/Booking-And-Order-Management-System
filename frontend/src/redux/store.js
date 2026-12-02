import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./authSlice";
import servicesSlice from "./servicesSlice";
import bookingsSlice from "./bookingsSlice";
import dashboardSlice from "./dashboardSlice";
import usersSlice from "./usersSlice";
const store = configureStore({
  reducer: {
    auth: authSlice,
    services: servicesSlice,
    bookings: bookingsSlice,
    dashboard: dashboardSlice,
    users: usersSlice,
  },
});

export default store;
