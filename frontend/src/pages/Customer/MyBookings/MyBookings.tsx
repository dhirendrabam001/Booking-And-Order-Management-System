import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CalendarDays,
  Clock,
  Eye,
  XCircle,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "./MyBookings.css";

type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

interface Booking {
  id: number;
  bookingNumber: string;
  serviceName: string;
  category: string;
  bookingDate: string;
  bookingTime: string;
  price: number;
  status: BookingStatus;
  createdAt: string;
}

const initialBookings: Booking[] = [
  {
    id: 1,
    bookingNumber: "BK-1001",
    serviceName: "Website Development",
    category: "Development",
    bookingDate: "2026-12-03",
    bookingTime: "10:00",
    price: 15000,
    status: "CONFIRMED",
    createdAt: "2026-11-25",
  },
  {
    id: 2,
    bookingNumber: "BK-1002",
    serviceName: "UI/UX Design",
    category: "Design",
    bookingDate: "2026-12-05",
    bookingTime: "11:30",
    price: 8000,
    status: "PENDING",
    createdAt: "2026-11-26",
  },
  {
    id: 3,
    bookingNumber: "BK-1003",
    serviceName: "Digital Marketing",
    category: "Marketing",
    bookingDate: "2026-11-25",
    bookingTime: "14:00",
    price: 12000,
    status: "COMPLETED",
    createdAt: "2026-11-15",
  },
  {
    id: 4,
    bookingNumber: "BK-1004",
    serviceName: "Mobile App Development",
    category: "Development",
    bookingDate: "2026-12-08",
    bookingTime: "09:30",
    price: 25000,
    status: "IN_PROGRESS",
    createdAt: "2026-11-27",
  },
  {
    id: 5,
    bookingNumber: "BK-1005",
    serviceName: "SEO Optimization",
    category: "Marketing",
    bookingDate: "2026-12-10",
    bookingTime: "13:00",
    price: 6000,
    status: "PENDING",
    createdAt: "2026-11-28",
  },
];

const statusOptions: (BookingStatus | "ALL")[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function MyBookings() {
  const [bookings, setBookings] = useState(initialBookings);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | "ALL">(
    "ALL",
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        booking.bookingNumber.toLowerCase().includes(search) ||
        booking.serviceName.toLowerCase().includes(search);

      const matchesStatus =
        selectedStatus === "ALL" || booking.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchTerm, selectedStatus]);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  const activeBookings = bookings.filter(
    (booking) =>
      booking.status === "CONFIRMED" || booking.status === "IN_PROGRESS",
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const handleCancelBooking = (bookingId: number) => {
    const booking = bookings.find((item) => item.id === bookingId);

    if (!booking) return;

    if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${booking.bookingNumber}?`,
    );

    if (!confirmed) return;

    setBookings((currentBookings) =>
      currentBookings.map((item) =>
        item.id === bookingId ? { ...item, status: "CANCELLED" } : item,
      ),
    );
  };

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

  return (
    <div className="my-bookings-page">
      {/* Page Header */}
      <div className="my-bookings-header">
        <div>
          <span className="my-bookings-eyebrow">BOOKING MANAGEMENT</span>

          <h2>My Bookings</h2>

          <p>View and manage all your service booking requests.</p>
        </div>

        <Link to="/services" className="new-booking-btn">
          + Book a Service
        </Link>
      </div>

      {/* Statistics */}
      <div className="my-bookings-stats">
        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon total">
            <ClipboardList size={20} />
          </div>

          <div>
            <span>Total Bookings</span>
            <h3>{totalBookings}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon pending">
            <Clock size={20} />
          </div>

          <div>
            <span>Pending</span>
            <h3>{pendingBookings}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon active">
            <AlertCircle size={20} />
          </div>

          <div>
            <span>Active</span>
            <h3>{activeBookings}</h3>
          </div>
        </div>

        <div className="my-booking-stat-card">
          <div className="my-booking-stat-icon completed">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Completed</span>
            <h3>{completedBookings}</h3>
          </div>
        </div>
      </div>

      {/* Booking List */}
      <div className="my-bookings-content">
        <div className="my-bookings-list-header">
          <div>
            <h4>Booking History</h4>
            <p>
              {filteredBookings.length} booking
              {filteredBookings.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="my-bookings-filters">
          <div className="my-bookings-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by service or booking ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value as BookingStatus | "ALL")
            }
            aria-label="Filter bookings by status"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "ALL" ? "All Statuses" : status.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        {filteredBookings.length > 0 ? (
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
                {filteredBookings.map((booking) => {
                  const canCancel =
                    booking.status === "PENDING" ||
                    booking.status === "CONFIRMED";

                  return (
                    <tr key={booking.id}>
                      <td>
                        <span className="booking-id">
                          {booking.bookingNumber}
                        </span>
                      </td>

                      <td>
                        <div className="booking-service-cell">
                          <strong>{booking.serviceName}</strong>
                          <span>{booking.category}</span>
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
                          NPR {booking.price.toLocaleString("en-IN")}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`booking-status-badge ${getStatusClass(
                            booking.status,
                          )}`}
                        >
                          {booking.status.replace("_", " ")}
                        </span>
                      </td>

                      <td>
                        <div className="booking-action-buttons">
                          <Link
                            to={`/my-bookings/${booking.id}`}
                            className="booking-view-btn"
                            title="View booking details"
                            aria-label={`View ${booking.bookingNumber}`}
                          >
                            <Eye size={16} />
                          </Link>

                          {canCancel && (
                            <button
                              type="button"
                              className="booking-cancel-btn"
                              title="Cancel booking"
                              aria-label={`Cancel ${booking.bookingNumber}`}
                              onClick={() => handleCancelBooking(booking.id)}
                            >
                              <XCircle size={16} />
                            </button>
                          )}
                        </div>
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

            <h5>No bookings found</h5>

            <p>
              There are no bookings matching your search or selected filter.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedStatus("ALL");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
