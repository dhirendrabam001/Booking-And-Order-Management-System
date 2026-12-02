import axios from "axios";
import { useDispatch } from "react-redux";

import { BOOKINGS_API_END_POINT } from "../apis/apis";
import { upsertBooking } from "../redux/bookingsSlice";
import { showError, showPromise } from "../utils/toast";

const useBookingActions = () => {
  const dispatch = useDispatch();

  const createBooking = async (bookingData) => {
    try {
      const response = await showPromise(
        axios.post(BOOKINGS_API_END_POINT, bookingData, {
          withCredentials: true,
        }),
        {
          pending: "Creating booking...",
          success: "Booking created successfully.",
          error: "Failed to create booking",
        },
      );
      const booking = response?.data?.booking;

      if (!response?.data?.success || !booking) {
        showError(response?.data?.message || "Could not create the booking.");
        return null;
      }

      dispatch(upsertBooking({ scope: "customer", booking }));
      return booking;
    } catch (error) {
      console.error("Create booking error:", error.response?.data || error);
      return null;
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await showPromise(
        axios.patch(
          `${BOOKINGS_API_END_POINT}/my-bookings/${bookingId}/cancel`,
          {},
          { withCredentials: true },
        ),
        {
          pending: "Cancelling booking...",
          success: "Booking cancelled.",
          error: "Failed to cancel booking",
        },
      );
      const booking = response?.data?.booking;

      if (!response?.data?.success || !booking) {
        showError(response?.data?.message || "Could not cancel the booking.");
        return null;
      }

      dispatch(
        upsertBooking({
          scope: "customer",
          booking: { _id: booking._id, status: booking.status },
        }),
      );
      return booking;
    } catch (error) {
      console.error("Cancel booking error:", error.response?.data || error);
      return null;
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await showPromise(
        axios.patch(
          `${BOOKINGS_API_END_POINT}/admin/${bookingId}/status`,
          { status },
          { withCredentials: true },
        ),
        {
          pending: "Updating booking status...",
          success: "Booking status updated.",
          error: "Failed to update booking status",
        },
      );
      const booking = response?.data?.booking;

      if (!response?.data?.success || !booking) {
        showError(
          response?.data?.message || "Could not update booking status.",
        );
        return null;
      }

      dispatch(
        upsertBooking({
          scope: "admin",
          booking: { _id: booking._id, status: booking.status },
        }),
      );
      return booking;
    } catch (error) {
      console.error("Update booking status error:", error.response?.data || error);
      return null;
    }
  };

  return { createBooking, cancelBooking, updateBookingStatus };
};

export default useBookingActions;
