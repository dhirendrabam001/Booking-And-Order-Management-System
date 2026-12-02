import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  customerBookings: [],
  customerPagination: null,
  adminBookings: [],
  adminPagination: null,
};

const getKeys = (scope) =>
  scope === "admin"
    ? { bookings: "adminBookings", pagination: "adminPagination" }
    : { bookings: "customerBookings", pagination: "customerPagination" };

const getBookingId = (booking) => String(booking?._id || booking?.id || "");

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    setBookingList: (state, action) => {
      const { bookings, pagination, scope } = action.payload;
      const keys = getKeys(scope);
      state[keys.bookings] = bookings;
      state[keys.pagination] = pagination;
    },
    upsertBooking: (state, action) => {
      const { booking, scope } = action.payload;
      const keys = getKeys(scope);
      const bookingId = getBookingId(booking);
      const existingIndex = state[keys.bookings].findIndex(
        (item) => getBookingId(item) === bookingId,
      );

      if (existingIndex === -1) {
        state[keys.bookings].unshift(booking);
      } else {
        state[keys.bookings][existingIndex] = {
          ...state[keys.bookings][existingIndex],
          ...booking,
        };
      }

      if (state[keys.pagination]) {
        state[keys.pagination].total += existingIndex === -1 ? 1 : 0;
      }
    },
  },
});

export const { setBookingList, upsertBooking } = bookingsSlice.actions;
export default bookingsSlice.reducer;
