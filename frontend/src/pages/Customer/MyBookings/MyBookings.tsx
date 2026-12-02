import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Search,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./MyBookings.css";
import useBookingActions from "../../../hooks/useBookingActions.jsx";
import useBookingList from "../../../hooks/useBookingList.jsx";
import type { BookingRecord, BookingStatus } from "../../../types/booking";

const statusOptions: Array<BookingStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatTime = (time: string) => {
  return new Date(`2000-01-01T${time}:00+05:45`).toLocaleTimeString("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatBookingId = (id: string) => id.slice(-8).toUpperCase();
const formatStatus = (status: BookingStatus) => status.replace("_", " ");

const getServiceName = (booking: BookingRecord) =>
  typeof booking.service === "object"
    ? booking.service?.name || "Service removed"
    : "Service removed";

const getServiceCategory = (booking: BookingRecord) =>
  typeof booking.service === "object" ? booking.service?.category || "-" : "-";

const getStatusClass = (status: BookingStatus) => {
  switch (status) {
    case "PENDING":
      return "pending";
    case "CONFIRMED":
      return "confirmed";
    case "IN_PROGRESS":
      return "in-progress";
    case "COMPLETED":
      return "completed";
    case "CANCELLED":
      return "cancelled";
    default:
      return "";
  }
};

function MyBookings() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | "ALL">(
    "ALL",
  );
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancellingId, setCancellingId] = useState("");
  const limit = 10;

  const {
    bookings,
    pagination,
    loading,
    error,
  } = useBookingList({
    scope: "customer",
    page,
    limit,
    status: selectedStatus === "ALL" ? "" : selectedStatus,
    refreshKey,
  });
  const { cancelBooking } = useBookingActions();

  const filteredBookings = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return bookings;

    return bookings.filter((booking: BookingRecord) => {
      const serviceName = getServiceName(booking);
      const id = String(booking._id || "");

      return (
        id.toLowerCase().includes(search) ||
        formatBookingId(id).toLowerCase().includes(search) ||
        serviceName.toLowerCase().includes(search)
      );
    });
  }, [bookings, searchTerm]);

  const totalPages = Math.max(1, pagination?.totalPages || 1);
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pendingBookings = bookings.filter(
    (booking: BookingRecord) => booking.status === "PENDING",
  ).length;
  const activeBookings = bookings.filter(
    (booking: BookingRecord) =>
      booking.status === "CONFIRMED" || booking.status === "IN_PROGRESS",
  ).length;
  const completedBookings = bookings.filter(
    (booking: BookingRecord) => booking.status === "COMPLETED",
  ).length;

  const handleCancelBooking = async (booking: BookingRecord) => {
    if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") return;

    const bookingId = String(booking._id);
    if (
      !window.confirm(
        `Are you sure you want to cancel booking ${formatBookingId(bookingId)}?`,
      )
    ) {
      return;
    }

    setCancellingId(bookingId);
    try {
      const cancelledBooking = await cancelBooking(bookingId);
      if (cancelledBooking) {
        setPage(1);
        setRefreshKey((key) => key + 1);
      }
    } finally {
      setCancellingId("");
    }
  };

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-header">
        <div>
          <span className="my-bookings-eyebrow">BOOKING MANAGEMENT</span>
          <h2>My Bookings</h2>
          <p>View your service booking history and cancel eligible bookings.</p>
        </div>

        <Link to="/services" className="new-booking-btn">
          + Book a Service
        </Link>
      </div>

      <div className="my-bookings-stats">
        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon total">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Matching Bookings</span>
            <h3>{pagination?.total ?? 0}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon pending">
            <Clock size={20} />
          </div>
          <div>
            <span>Pending on this page</span>
            <h3>{pendingBookings}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon active">
            <Clock size={20} />
          </div>
          <div>
            <span>Active on this page</span>
            <h3>{activeBookings}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon completed">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Completed on this page</span>
            <h3>{completedBookings}</h3>
          </div>
        </div>
      </div>

      <div className="my-bookings-content">
        <div className="my-bookings-list-header">
          <div>
            <h4>Booking History</h4>
            <p>
              {loading
                ? "Loading bookings..."
                : `${pagination?.total ?? 0} booking${
                    pagination?.total === 1 ? "" : "s"
                  } found`}
            </p>
          </div>
        </div>

        <div className="my-bookings-filters">
          <div className="my-bookings-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search this page by service or booking ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search bookings on this page"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(event) => {
              setSelectedStatus(event.target.value as BookingStatus | "ALL");
              setPage(1);
            }}
            aria-label="Filter bookings by status"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "ALL" ? "All Statuses" : formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="my-bookings-empty" role="status">
            <p>Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="my-bookings-empty" role="alert">
            <p>{error}</p>
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="my-bookings-table-wrapper">
            <table className="my-bookings-table">
              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>SERVICE</th>
                  <th>BOOKING DATE</th>
                  <th>PRICE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking: BookingRecord) => {
                  const bookingId = String(booking._id);
                  const canCancel =
                    booking.status === "PENDING" ||
                    booking.status === "CONFIRMED";

                  return (
                    <tr key={bookingId}>
                      <td>
                        <span className="booking-id">
                          {formatBookingId(bookingId)}
                        </span>
                      </td>
                      <td>
                        <div className="booking-service-cell">
                          <strong>
                            {getServiceName(booking)}
                          </strong>
                          <span>{getServiceCategory(booking)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="booking-date-cell">
                          <span>
                            <CalendarDays size={14} />
                            {formatDate(booking.bookingDate)}
                          </span>
                          <small>
                            <Clock size={13} />
                            {formatTime(booking.bookingTime)}
                          </small>
                        </div>
                      </td>
                      <td>
                        <strong className="booking-price">
                          NPR{" "}
                          {Number(booking.servicePrice || 0).toLocaleString(
                            "en-IN",
                          )}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`booking-status-badge ${getStatusClass(
                            booking.status,
                          )}`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>
                      <td>
                        {canCancel && (
                          <button
                            type="button"
                            className="booking-cancel-btn"
                            title="Cancel booking"
                            aria-label={`Cancel booking ${formatBookingId(
                              bookingId,
                            )}`}
                            disabled={cancellingId === bookingId}
                            onClick={() => handleCancelBooking(booking)}
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="my-bookings-empty">
            <div className="my-bookings-empty-icon">
              <ClipboardList size={27} />
            </div>
            <h5>{error ? "Unable to load bookings" : "No bookings found"}</h5>
            <p>
              {error ||
                "There are no bookings matching your search or selected filter."}
            </p>
            {!error && (searchTerm || selectedStatus !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatus("ALL");
                  setPage(1);
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="booking-table-footer">
              Showing {filteredBookings.length} on this page of{" "}
              {pagination?.total ?? 0} bookings
            </div>
            {totalPages > 1 && (
              <nav className="booking-pagination" aria-label="Booking pages">
                <button
                  type="button"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
