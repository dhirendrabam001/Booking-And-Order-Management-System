import axios from "axios";
import { useEffect, useState } from "react";

import { BOOKINGS_API_END_POINT } from "../apis/apis";

const useBookingDetails = (bookingId, scope = "customer", refreshKey = 0) => {
  const [booking, setBooking] = useState(null);
  const [loadedBookingId, setLoadedBookingId] = useState("");
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bookingId) {
      setBooking(null);
      setLoadedBookingId("");
      setLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    let isCurrent = true;
    const endpoint =
      scope === "admin"
        ? `${BOOKINGS_API_END_POINT}/admin/${bookingId}`
        : `${BOOKINGS_API_END_POINT}/my-bookings/${bookingId}`;

    const fetchBooking = async () => {
      setLoading(true);
      setError("");
      setBooking(null);
      setLoadedBookingId("");

      try {
        const response = await axios.get(endpoint, {
          withCredentials: true,
          signal: controller.signal,
        });

        if (!response.data.success || !response.data.booking) {
          throw new Error(response.data.message || "Invalid booking response");
        }

        if (isCurrent) {
          setBooking(response.data.booking);
          setLoadedBookingId(String(bookingId));
        }
      } catch (requestError) {
        if (!controller.signal.aborted && isCurrent) {
          setBooking(null);
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Failed to load booking details.",
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchBooking();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [bookingId, scope, refreshKey]);

  return {
    booking: loadedBookingId === String(bookingId || "") ? booking : null,
    loading,
    error,
  };
};

export default useBookingDetails;
