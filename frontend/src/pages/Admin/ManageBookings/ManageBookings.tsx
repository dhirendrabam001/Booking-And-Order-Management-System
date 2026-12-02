import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Eye,
  Search,
  X,
} from "lucide-react";
import "./ManageBookings.css";
import useBookingActions from "../../../hooks/useBookingActions.jsx";
import useBookingDetails from "../../../hooks/useBookingDetails.jsx";
import useBookingList from "../../../hooks/useBookingList.jsx";
import type { BookingRecord, BookingStatus } from "../../../types/booking";

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

const formatAmount = (amount: number) =>
  `NPR ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

const formatTime = (time: string) => {
  return new Date(`2000-01-01T${time}:00+05:45`).toLocaleTimeString("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatStatus = (status: BookingStatus) => status.replace("_", " ");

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

const getCustomerName = (booking: BookingRecord) =>
  typeof booking.customer === "object"
    ? booking.customer?.name || "Customer"
    : "Customer";

const getCustomerEmail = (booking: BookingRecord) =>
  typeof booking.customer === "object" ? booking.customer?.email || "" : "";

const getServiceName = (booking: BookingRecord) =>
  typeof booking.service === "object"
    ? booking.service?.name || "Service removed"
    : "Service removed";

function ManageBookings() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [detailRefreshKey, setDetailRefreshKey] = useState(0);
  const limit = 10;

  const {
    bookings,
    pagination,
    loading,
    error,
  } = useBookingList({
    scope: "admin",
    page,
    limit,
    status: statusFilter === "ALL" ? "" : statusFilter,
    date: dateFilter,
    refreshKey,
  });
  const {
    booking: bookingDetails,
    loading: detailsLoading,
    error: detailsError,
  } = useBookingDetails(
    selectedBooking?._id,
    "admin",
    detailRefreshKey,
  );
  const { updateBookingStatus } = useBookingActions();

  const filteredBookings = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    if (!searchValue) return bookings;

    return bookings.filter((booking: BookingRecord) => {
      const customer = getCustomerName(booking).toLowerCase();
      const email = getCustomerEmail(booking).toLowerCase();
      const service = getServiceName(booking).toLowerCase();
      const id = String(booking._id || "").toLowerCase();

      return (
        id.includes(searchValue) ||
        customer.includes(searchValue) ||
        email.includes(searchValue) ||
        service.includes(searchValue)
      );
    });
  }, [bookings, search]);

  const totalPages = Math.max(1, pagination?.totalPages || 1);
  const currentPage = Math.min(page, totalPages);
  const totalBookings = pagination?.total ?? 0;
  const pendingCount = bookings.filter(
    (booking: BookingRecord) => booking.status === "PENDING",
  ).length;
  const confirmedCount = bookings.filter(
    (booking: BookingRecord) => booking.status === "CONFIRMED",
  ).length;
  const completedCount = bookings.filter(
    (booking: BookingRecord) => booking.status === "COMPLETED",
  ).length;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    if (!selectedBooking) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedBooking]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setDateFilter("");
    setPage(1);
  };

  const handleStatusUpdate = async (
    booking: BookingRecord,
    nextStatus: BookingStatus,
  ) => {
    if (!allowedTransitions[booking.status].includes(nextStatus)) return;

    const bookingId = booking._id;
    if (
      !window.confirm(
        `Change booking ${bookingId.slice(-8).toUpperCase()} from ${formatStatus(
          booking.status,
        )} to ${formatStatus(nextStatus)}?`,
      )
    ) {
      return;
    }

    setUpdatingId(bookingId);
    try {
      const updatedBooking = await updateBookingStatus(bookingId, nextStatus);
      if (updatedBooking) {
        setSelectedBooking((previous: BookingRecord | null) =>
          previous?._id === bookingId
            ? { ...previous, status: updatedBooking.status }
            : previous,
        );
        setDetailRefreshKey((key) => key + 1);
        setRefreshKey((key) => key + 1);
      }
    } finally {
      setUpdatingId("");
    }
  };

  const bookingForModal = bookingDetails || selectedBooking;

  return (
    <div className="manage-bookings">
      <div className="manage-bookings-heading">
        <div>
          <h1>Manage Bookings</h1>
          <p>Review customer bookings and manage their status.</p>
        </div>
      </div>

      <div className="row g-3 booking-stats-row">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="booking-stat-card">
            <div>
              <span>Total Matching Bookings</span>
              <strong>{totalBookings}</strong>
            </div>
            <ClipboardList size={21} />
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="booking-stat-card">
            <div>
              <span>Pending on this page</span>
              <strong>{pendingCount}</strong>
            </div>
            <Clock3 size={21} />
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="booking-stat-card">
            <div>
              <span>Confirmed on this page</span>
              <strong>{confirmedCount}</strong>
            </div>
            <CheckCircle2 size={21} />
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="booking-stat-card">
            <div>
              <span>Completed on this page</span>
              <strong>{completedCount}</strong>
            </div>
            <CheckCircle2 size={21} />
          </div>
        </div>
      </div>

      <section className="booking-management-panel">
        <div className="booking-list-heading">
          <div>
            <h3>All Bookings</h3>
            <p>
              {loading
                ? "Loading bookings..."
                : `${totalBookings} matching booking${
                    totalBookings === 1 ? "" : "s"
                  }`}
            </p>
          </div>
        </div>

        <div className="booking-toolbar">
          <div className="booking-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search this page by customer or service..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search bookings on this page"
            />
          </div>

          <select
            className="booking-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as BookingStatus | "ALL");
              setPage(1);
            }}
            aria-label="Filter bookings by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <div className="booking-date-filter">
            <CalendarDays size={17} />
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => {
                setDateFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter bookings by date"
            />
          </div>

          {(search || statusFilter !== "ALL" || dateFilter) && (
            <button
              type="button"
              className="booking-clear-btn"
              onClick={clearFilters}
            >
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <div className="booking-empty-state" role="status">
            <p>Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="booking-empty-state" role="alert">
            <p>{error}</p>
          </div>
        ) : filteredBookings.length > 0 ? (
          <>
            <div className="booking-table-wrapper">
              <table className="booking-management-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Booking Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking: BookingRecord) => (
                    <tr key={booking._id}>
                      <td className="booking-id-cell">
                        {booking._id.slice(-8).toUpperCase()}
                      </td>
                      <td>
                        <div className="booking-customer-cell">
                          <strong>{getCustomerName(booking)}</strong>
                          <span>{getCustomerEmail(booking)}</span>
                        </div>
                      </td>
                      <td>{getServiceName(booking)}</td>
                      <td>
                        {formatDate(booking.bookingDate)}{" "}
                        <small>{formatTime(booking.bookingTime)}</small>
                      </td>
                      <td className="booking-amount-cell">
                        {formatAmount(booking.servicePrice)}
                      </td>
                      <td>
                        <span
                          className={`booking-status ${getStatusClass(
                            booking.status,
                          )}`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="booking-view-btn"
                          onClick={() => setSelectedBooking(booking)}
                          aria-label={`View booking ${booking._id}`}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="booking-mobile-list">
              {filteredBookings.map((booking: BookingRecord) => (
                <div className="booking-mobile-card" key={booking._id}>
                  <div className="booking-mobile-top">
                    <div>
                      <strong>{booking._id.slice(-8).toUpperCase()}</strong>
                      <span>{getCustomerName(booking)}</span>
                    </div>
                    <span
                      className={`booking-status ${getStatusClass(
                        booking.status,
                      )}`}
                    >
                      {formatStatus(booking.status)}
                    </span>
                  </div>
                  <div className="booking-mobile-details">
                    <span>{getServiceName(booking)}</span>
                    <span>
                      {formatDate(booking.bookingDate)} ·{" "}
                      {formatTime(booking.bookingTime)}
                    </span>
                    <strong>{formatAmount(booking.servicePrice)}</strong>
                  </div>
                  <button
                    type="button"
                    className="booking-mobile-view-btn"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <Eye size={15} /> View Details
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="booking-empty-state">
            <ClipboardList size={32} />
            <h4>No bookings found</h4>
            <p>Try changing your search or filters.</p>
            {(search || statusFilter !== "ALL" || dateFilter) && (
              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="booking-table-footer">
              Showing {filteredBookings.length} on this page of {totalBookings}{" "}
              matching bookings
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
      </section>

      {selectedBooking && (
        <div
          className="booking-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedBooking(null);
          }}
        >
          <div
            className="booking-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >
            <div className="booking-modal-heading">
              <div>
                <h3 id="booking-modal-title">Booking Details</h3>
                <p>{selectedBooking._id}</p>
              </div>
              <button
                type="button"
                className="booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="booking-modal-body">
              {detailsLoading && (
                <p role="status">Loading full booking details...</p>
              )}
              {detailsError && <p role="alert">{detailsError}</p>}

              {bookingForModal && (
                <>
                  <div className="booking-detail-section">
                    <h4>Customer Information</h4>
                    <div className="booking-detail-row">
                      <span>Customer</span>
                      <strong>{getCustomerName(bookingForModal)}</strong>
                    </div>
                    <div className="booking-detail-row">
                      <span>Email</span>
                      <strong>{getCustomerEmail(bookingForModal) || "—"}</strong>
                    </div>
                  </div>

                  <div className="booking-detail-section">
                    <h4>Service and Schedule</h4>
                    <div className="booking-detail-row">
                      <span>Service</span>
                      <strong>{getServiceName(bookingForModal)}</strong>
                    </div>
                    <div className="booking-detail-row">
                      <span>Booking Date</span>
                      <strong>{formatDate(bookingForModal.bookingDate)}</strong>
                    </div>
                    <div className="booking-detail-row">
                      <span>Booking Time</span>
                      <strong>{formatTime(bookingForModal.bookingTime)}</strong>
                    </div>
                    <div className="booking-detail-row">
                      <span>Amount</span>
                      <strong>{formatAmount(bookingForModal.servicePrice)}</strong>
                    </div>
                    <div className="booking-detail-row">
                      <span>Created At</span>
                      <strong>
                        {new Date(bookingForModal.createdAt).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="booking-detail-section">
                    <h4>Customer Notes</h4>
                    <p className="booking-customer-message">
                      {bookingForModal.details || "No additional details provided."}
                    </p>
                  </div>

                  <div className="booking-detail-section">
                    <h4>Current Status</h4>
                    <span
                      className={`booking-status ${getStatusClass(
                        bookingForModal.status,
                      )}`}
                    >
                      {formatStatus(bookingForModal.status)}
                    </span>
                  </div>

                  <div className="booking-status-actions">
                    <h4>Update Booking Status</h4>
                    {allowedTransitions[bookingForModal.status].length > 0 ? (
                      <div className="booking-transition-buttons">
                        {allowedTransitions[bookingForModal.status].map(
                          (nextStatus) => (
                            <button
                              type="button"
                              key={nextStatus}
                              className={`booking-transition-btn ${getStatusClass(
                                nextStatus,
                              )}`}
                              disabled={updatingId === bookingForModal._id}
                              onClick={() =>
                                handleStatusUpdate(bookingForModal, nextStatus)
                              }
                            >
                              {updatingId === bookingForModal._id
                                ? "Updating..."
                                : nextStatus === "CANCELLED"
                                  ? "Cancel Booking"
                                  : `Mark as ${formatStatus(nextStatus)}`}
                            </button>
                          ),
                        )}
                      </div>
                    ) : (
                      <p className="booking-no-transition">
                        This booking is in a final status. No further changes
                        are allowed.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageBookings;
