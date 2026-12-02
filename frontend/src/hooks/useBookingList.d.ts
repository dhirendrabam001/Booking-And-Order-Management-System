import type { BookingPagination, BookingRecord, BookingStatus } from "../types/booking";

declare const useBookingList: (options?: {
  scope?: "customer" | "admin";
  page?: number;
  limit?: number;
  status?: BookingStatus | "";
  date?: string;
  refreshKey?: number;
}) => {
  bookings: BookingRecord[];
  pagination: BookingPagination | null;
  loading: boolean;
  error: string;
};

export default useBookingList;
