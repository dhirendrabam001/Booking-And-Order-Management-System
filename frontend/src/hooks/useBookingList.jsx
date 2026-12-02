import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { BOOKINGS_API_END_POINT } from "../apis/apis";
import { setBookingList } from "../redux/bookingsSlice";
import { showError } from "../utils/toast";

const useBookingList = ({
  scope = "customer",
  page = 1,
  limit = 10,
  status = "",
  date = "",
  refreshKey = 0,
}) => {
  const dispatch = useDispatch();
  const list = useSelector((state) =>
    scope === "admin"
      ? state.bookings.adminBookings
      : state.bookings.customerBookings,
  );
  const pagination = useSelector((state) =>
    scope === "admin"
      ? state.bookings.adminPagination
      : state.bookings.customerPagination,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;
    const endpoint =
      scope === "admin"
        ? `${BOOKINGS_API_END_POINT}/admin/all`
        : `${BOOKINGS_API_END_POINT}/my-bookings`;

    const fetchBookings = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(endpoint, {
          withCredentials: true,
          signal: controller.signal,
          params: {
            page,
            limit,
            ...(status ? { status } : {}),
            ...(date ? { date } : {}),
          },
        });

        if (
          !response.data.success ||
          !Array.isArray(response.data.bookings) ||
          !response.data.pagination
        ) {
          throw new Error(response.data.message || "Invalid bookings response");
        }

        if (isCurrent) {
          dispatch(
            setBookingList({
              scope,
              bookings: response.data.bookings,
              pagination: response.data.pagination,
            }),
          );
        }
      } catch (requestError) {
        if (!controller.signal.aborted && isCurrent) {
          const message =
            requestError.response?.data?.message ||
            requestError.message ||
            "Failed to load bookings.";
          setError(message);
          showError(message);
          console.error("Fetch bookings error:", requestError.response?.data || requestError);
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchBookings();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [dispatch, scope, page, limit, status, date, refreshKey]);

  return { bookings: list, pagination, loading, error };
};

export default useBookingList;
