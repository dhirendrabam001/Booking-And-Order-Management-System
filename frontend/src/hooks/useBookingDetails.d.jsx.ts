import type { BookingRecord } from "../types/booking";

declare const useBookingDetails: (
  bookingId?: string,
  scope?: "customer" | "admin",
  refreshKey?: number,
) => {
  booking: BookingRecord | null;
  loading: boolean;
  error: string;
};

export default useBookingDetails;
