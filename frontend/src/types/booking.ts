export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type BookingRecord = {
  _id: string;
  customer?: { name?: string; email?: string } | string | null;
  service?: {
    name?: string;
    category?: string;
    description?: string;
    duration?: string;
  } | string | null;
  bookingDate: string;
  bookingTime: string;
  servicePrice: number;
  details: string;
  status: BookingStatus;
  createdAt: string;
};

export type BookingPagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CreateBookingInput = {
  serviceId: string;
  bookingDate: string;
  bookingTime: string;
  details: string;
};
