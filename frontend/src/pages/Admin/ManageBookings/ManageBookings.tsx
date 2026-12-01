import { useMemo, useState } from "react";
import {
  Search,
  Eye,
  CalendarDays,
  X,
  ClipboardList,
  Clock3,
  CheckCircle2,
} from "lucide-react";
import "./ManageBookings.css";

type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  bookingDate: string;
  bookingTime: string;
  amount: number;
  details: string;
  status: BookingStatus;
  createdAt: string;
}

const initialBookings: Booking[] = [
  {
    id: "BK-1001",
    customerName: "John Smith",
    customerEmail: "john@example.com",
    serviceName: "Website Development",
    bookingDate: "2026-12-03",
    bookingTime: "10:00",
    amount: 15000,
    details: "I need a responsive business website with five pages.",
    status: "CONFIRMED",
    createdAt: "2026-11-27",
  },
  {
    id: "BK-1002",
    customerName: "Sarah Johnson",
    customerEmail: "sarah@example.com",
    serviceName: "UI/UX Design",
    bookingDate: "2026-12-05",
    bookingTime: "11:30",
    amount: 8000,
    details: "Design a clean dashboard for my business application.",
    status: "PENDING",
    createdAt: "2026-11-28",
  },
  {
    id: "BK-1003",
    customerName: "Michael Brown",
    customerEmail: "michael@example.com",
    serviceName: "Digital Marketing",
    bookingDate: "2026-12-06",
    bookingTime: "14:00",
    amount: 12000,
    details: "I want to improve my business social media presence.",
    status: "IN_PROGRESS",
    createdAt: "2026-11-29",
  },
  {
    id: "BK-1004",
    customerName: "Emily Davis",
    customerEmail: "emily@example.com",
    serviceName: "Mobile App Development",
    bookingDate: "2026-11-25",
    bookingTime: "09:30",
    amount: 25000,
    details: "Develop a simple mobile application for my store.",
    status: "COMPLETED",
    createdAt: "2026-11-20",
  },
  {
    id: "BK-1005",
    customerName: "David Wilson",
    customerEmail: "david@example.com",
    serviceName: "SEO Optimization",
    bookingDate: "2026-12-10",
    bookingTime: "13:00",
    amount: 6000,
    details: "Improve the search engine ranking of my website.",
    status: "PENDING",
    createdAt: "2026-11-30",
  },
  {
    id: "BK-1006",
    customerName: "Olivia Martin",
    customerEmail: "olivia@example.com",
    serviceName: "Logo Design",
    bookingDate: "2026-11-22",
    bookingTime: "15:00",
    amount: 4000,
    details: "I need a modern logo for my new company.",
    status: "CANCELLED",
    createdAt: "2026-11-18",
  },
];

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

const formatAmount = (amount: number) =>
  `NPR ${amount.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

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

function ManageBookings() {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        booking.id.toLowerCase().includes(searchValue) ||
        booking.customerName.toLowerCase().includes(searchValue) ||
        booking.customerEmail.toLowerCase().includes(searchValue) ||
        booking.serviceName.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      const matchesDate = !dateFilter || booking.bookingDate === dateFilter;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [bookings, search, statusFilter, dateFilter]);

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED",
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const updateBookingStatus = (
    bookingId: string,
    nextStatus: BookingStatus,
  ) => {
    const booking = bookings.find((item) => item.id === bookingId);

    if (!booking) return;

    const allowedStatuses = allowedTransitions[booking.status];

    if (!allowedStatuses.includes(nextStatus)) {
      window.alert("This booking status transition is not allowed.");
      return;
    }

    const confirmed = window.confirm(
      `Change booking ${booking.id} from ${formatStatus(
        booking.status,
      )} to ${formatStatus(nextStatus)}?`,
    );

    if (!confirmed) return;

    setBookings((previous) =>
      previous.map((item) =>
        item.id === bookingId ? { ...item, status: nextStatus } : item,
      ),
    );

    setSelectedBooking((previous) =>
      previous?.id === bookingId
        ? { ...previous, status: nextStatus }
        : previous,
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setDateFilter("");
  };

  return (
    <div className="manage-bookings">
      {/* Page heading */}
      <div className="manage-bookings-heading">
        <div>
          <h1>Manage Bookings</h1>
          <p>View customer bookings and manage their status.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 booking-stats-row">
        <div className="col-12 col-sm-4">
          <div className="booking-stat-card">
            <div>
              <span>Total Bookings</span>
              <strong>{bookings.length}</strong>
            </div>
            <ClipboardList size={21} />
          </div>
        </div>

        <div className="col-12 col-sm-4">
          <div className="booking-stat-card">
            <div>
              <span>Pending Bookings</span>
              <strong>{pendingCount}</strong>
            </div>
            <Clock3 size={21} />
          </div>
        </div>

        <div className="col-12 col-sm-4">
          <div className="booking-stat-card">
            <div>
              <span>Confirmed Bookings</span>
              <strong>{confirmedCount}</strong>
            </div>
            <CheckCircle2 size={21} />
          </div>
        </div>
      </div>

      {/* Booking table */}
      <section className="booking-management-panel">
        <div className="booking-list-heading">
          <div>
            <h3>All Bookings</h3>
            <p>{completedCount} bookings have been completed.</p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="booking-toolbar">
          <div className="booking-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search ID, customer or service..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="booking-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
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
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter bookings by date"
            />
          </div>

          {(search || statusFilter !== "ALL" || dateFilter) && (
            <button className="booking-clear-btn" onClick={clearFilters}>
              Clear
            </button>
          )}
        </div>

        {/* Desktop table */}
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
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="booking-id-cell">{booking.id}</td>

                  <td>
                    <div className="booking-customer-cell">
                      <strong>{booking.customerName}</strong>
                      <span>{booking.customerEmail}</span>
                    </div>
                  </td>

                  <td>{booking.serviceName}</td>

                  <td>{formatDate(booking.bookingDate)}</td>

                  <td className="booking-amount-cell">
                    {formatAmount(booking.amount)}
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
                      className="booking-view-btn"
                      onClick={() => setSelectedBooking(booking)}
                      aria-label={`View booking ${booking.id}`}
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile booking cards */}
        <div className="booking-mobile-list">
          {filteredBookings.map((booking) => (
            <div className="booking-mobile-card" key={booking.id}>
              <div className="booking-mobile-top">
                <div>
                  <strong>{booking.id}</strong>
                  <span>{booking.customerName}</span>
                </div>

                <span
                  className={`booking-status ${getStatusClass(booking.status)}`}
                >
                  {formatStatus(booking.status)}
                </span>
              </div>

              <div className="booking-mobile-details">
                <span>{booking.serviceName}</span>
                <span>{formatDate(booking.bookingDate)}</span>
                <strong>{formatAmount(booking.amount)}</strong>
              </div>

              <button
                className="booking-mobile-view-btn"
                onClick={() => setSelectedBooking(booking)}
              >
                <Eye size={15} /> View Details
              </button>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredBookings.length === 0 && (
          <div className="booking-empty-state">
            <ClipboardList size={32} />
            <h4>No bookings found</h4>
            <p>Try changing your search or filters.</p>
            <button onClick={clearFilters}>Clear Filters</button>
          </div>
        )}

        <div className="booking-table-footer">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </section>

      {/* Booking details modal */}
      {selectedBooking && (
        <div
          className="booking-modal-backdrop"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="booking-modal-heading">
              <div>
                <h3>Booking Details</h3>
                <p>{selectedBooking.id}</p>
              </div>

              <button
                className="booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="booking-modal-body">
              <div className="booking-detail-section">
                <h4>Customer Information</h4>

                <div className="booking-detail-row">
                  <span>Customer</span>
                  <strong>{selectedBooking.customerName}</strong>
                </div>

                <div className="booking-detail-row">
                  <span>Email</span>
                  <strong>{selectedBooking.customerEmail}</strong>
                </div>
              </div>

              <div className="booking-detail-section">
                <h4>Service Information</h4>

                <div className="booking-detail-row">
                  <span>Service</span>
                  <strong>{selectedBooking.serviceName}</strong>
                </div>

                <div className="booking-detail-row">
                  <span>Booking Date</span>
                  <strong>{formatDate(selectedBooking.bookingDate)}</strong>
                </div>

                <div className="booking-detail-row">
                  <span>Booking Time</span>
                  <strong>{selectedBooking.bookingTime}</strong>
                </div>

                <div className="booking-detail-row">
                  <span>Amount</span>
                  <strong>{formatAmount(selectedBooking.amount)}</strong>
                </div>

                <div className="booking-detail-row">
                  <span>Created At</span>
                  <strong>{formatDate(selectedBooking.createdAt)}</strong>
                </div>
              </div>

              <div className="booking-detail-section">
                <h4>Booking Details</h4>
                <p className="booking-customer-message">
                  {selectedBooking.details}
                </p>
              </div>

              <div className="booking-detail-section">
                <h4>Current Status</h4>
                <span
                  className={`booking-status ${getStatusClass(
                    selectedBooking.status,
                  )}`}
                >
                  {formatStatus(selectedBooking.status)}
                </span>
              </div>

              <div className="booking-status-actions">
                <h4>Update Booking Status</h4>

                {allowedTransitions[selectedBooking.status].length > 0 ? (
                  <div className="booking-transition-buttons">
                    {allowedTransitions[selectedBooking.status].map(
                      (nextStatus) => (
                        <button
                          key={nextStatus}
                          className={`booking-transition-btn ${getStatusClass(
                            nextStatus,
                          )}`}
                          onClick={() =>
                            updateBookingStatus(selectedBooking.id, nextStatus)
                          }
                        >
                          {nextStatus === "CANCELLED"
                            ? "Cancel Booking"
                            : `Mark as ${formatStatus(nextStatus)}`}
                        </button>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="booking-no-transition">
                    This booking is in a final status. No further changes are
                    allowed.
                  </p>
                )}
              </div>
            </div>

            <div className="booking-modal-footer">
              <button onClick={() => setSelectedBooking(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageBookings;
