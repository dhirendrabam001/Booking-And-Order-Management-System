import type { BookingRecord, BookingStatus, CreateBookingInput } from "../types/booking";

declare const useBookingActions: () => {
  createBooking: (
    bookingData: CreateBookingInput,
  ) => Promise<BookingRecord | null>;
  cancelBooking: (bookingId: string) => Promise<BookingRecord | null>;
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
  ) => Promise<BookingRecord | null>;
};

export default useBookingActions;
