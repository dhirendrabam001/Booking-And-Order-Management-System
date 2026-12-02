import {
  Users,
  BriefcaseBusiness,
  CalendarCheck,
  Clock3,
  ArrowRight,
  Eye,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";
import useDashboardData from "../../../hooks/useDashboardData.jsx";

const formatAmount = (amount) =>
  `NPR ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatBookingId = (id) => String(id || "").slice(-8).toUpperCase();

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

const formatTime = (time) =>
  new Date(`2000-01-01T${time}:00+05:45`).toLocaleTimeString("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "numeric",
    minute: "2-digit",
  });

const getStatusClass = (status) => {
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

const AdminDashboard = () => {
  const { dashboard, loading, error } = useDashboardData("admin");

  if (!dashboard && loading) {
    return (
      <main className="admin-dashboard" role="status">
        <p>Loading admin dashboard...</p>
      </main>
    );
  }

  if (!dashboard && error) {
    return (
      <main className="admin-dashboard" role="alert">
        <p>{error}</p>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="admin-dashboard" role="alert">
        <p>Dashboard data is unavailable.</p>
      </main>
    );
  }

  const stats = [
    {
      title: "Total Users",
      value: dashboard.totalUsers.toLocaleString("en-IN"),
      description: "Registered accounts",
      icon: Users,
      className: "users",
    },
    {
      title: "Total Services",
      value: dashboard.totalServices.toLocaleString("en-IN"),
      description: "Services in the catalog",
      icon: BriefcaseBusiness,
      className: "services",
    },
    {
      title: "Total Bookings",
      value: dashboard.total.toLocaleString("en-IN"),
      description: "All booking statuses",
      icon: CalendarCheck,
      className: "bookings",
    },
    {
      title: "Completed Revenue",
      value: formatAmount(dashboard.completedRevenue),
      description: "From completed bookings",
      icon: CircleDollarSign,
      className: "revenue",
    },
  ];

  const recentBookings = dashboard.recentBookings || [];
  const popularServices = dashboard.popularServices || [];
  const bookingStatuses = [
    { label: "Pending", value: dashboard.pending, className: "pending-dot" },
    {
      label: "Confirmed",
      value: dashboard.confirmed,
      className: "confirmed-dot",
    },
    {
      label: "In Progress",
      value: dashboard.inProgress,
      className: "progress-dot",
    },
    {
      label: "Completed",
      value: dashboard.completed,
      className: "completed-dot",
    },
    {
      label: "Cancelled",
      value: dashboard.cancelled,
      className: "cancelled-dot",
    },
  ];

  return (
    <div className="admin-dashboard">
      {error && (
        <div className="admin-dashboard-error" role="alert">
          {error}
        </div>
      )}

      <div className="admin-page-heading">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Live overview of users, services and bookings.</p>
        </div>

        <Link to="/admin/services" className="admin-primary-btn">
          <BriefcaseBusiness size={17} />
          Manage Services
        </Link>
      </div>

      <div className="row g-3 admin-stats-row">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
              <div className="admin-stat-card">
                <div className="admin-stat-top">
                  <div className={`admin-stat-icon ${stat.className}`}>
                    <Icon size={21} />
                  </div>
                  <span className="admin-stat-change">Live</span>
                </div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <small className="admin-stat-description">
                  {stat.description}
                </small>
              </div>
            </div>
          );
        })}
      </div>

      <div className="row g-3 admin-overview-row">
        <div className="col-12 col-lg-8">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Recent Bookings</h3>
                <p>Latest customer booking activity</p>
              </div>
              <Link to="/admin/bookings" className="admin-text-link">
                View all <ArrowRight size={15} />
              </Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.length > 0 ? (
                    recentBookings.map((booking) => (
                      <tr key={booking._id}>
                        <td className="admin-booking-id">
                          {formatBookingId(booking._id)}
                        </td>
                        <td>{booking.customer?.name || "Customer"}</td>
                        <td>{booking.service?.name || "Service removed"}</td>
                        <td>{formatAmount(booking.servicePrice)}</td>
                        <td>
                          <span
                            className={`admin-status ${getStatusClass(
                              booking.status,
                            )}`}
                          >
                            {booking.status.replace("_", " ")}
                          </span>
                        </td>
                        <td>
                          <Link
                            to="/admin/bookings"
                            className="admin-view-btn"
                            aria-label={`View booking ${formatBookingId(
                              booking._id,
                            )}`}
                          >
                            <Eye size={16} />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>
                        <div className="admin-dashboard-empty">
                          <CalendarCheck size={26} />
                          <p>No bookings have been created yet.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="admin-mobile-bookings">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <div className="admin-mobile-booking" key={booking._id}>
                    <div>
                      <strong>{booking.service?.name || "Service removed"}</strong>
                      <span>
                        {formatBookingId(booking._id)} ·{" "}
                        {booking.customer?.name || "Customer"}
                      </span>
                      <span>
                        {formatDate(booking.bookingDate)} ·{" "}
                        {formatTime(booking.bookingTime)}
                      </span>
                    </div>
                    <div className="admin-mobile-booking-right">
                      <strong>{formatAmount(booking.servicePrice)}</strong>
                      <span
                        className={`admin-status ${getStatusClass(
                          booking.status,
                        )}`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-dashboard-empty">
                  <p>No bookings have been created yet.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-12 col-lg-4">
          <section className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Booking Summary</h3>
                <p>Current booking status</p>
              </div>
              <Clock3 size={19} className="admin-heading-icon" />
            </div>

            {bookingStatuses.map((status) => (
              <div className="admin-summary-item" key={status.label}>
                <div className="admin-summary-label">
                  <span className={`summary-dot ${status.className}`} />
                  {status.label}
                </div>
                <strong>{status.value}</strong>
              </div>
            ))}

            <Link to="/admin/bookings" className="admin-summary-link">
              Manage bookings <ArrowRight size={15} />
            </Link>
          </section>
        </div>
      </div>

      <div className="row g-3 admin-bottom-row">
        <div className="col-12 col-lg-7">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Popular Services</h3>
                <p>Services with the most non-cancelled bookings</p>
              </div>
              <Link to="/admin/services" className="admin-text-link">
                View all <ArrowRight size={15} />
              </Link>
            </div>

            {popularServices.length > 0 ? (
              <div className="popular-services-list">
                {popularServices.map((service) => (
                  <div
                    className="popular-service"
                    key={String(service.serviceId)}
                  >
                    <div className="popular-service-info">
                      <strong>{service.name}</strong>
                      <span>{service.bookings} bookings</span>
                    </div>
                    <div className="popular-service-progress">
                      <div>
                        <span
                          style={{ width: `${service.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-dashboard-empty">
                <BriefcaseBusiness size={26} />
                <p>No booking activity for services yet.</p>
              </div>
            )}
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="admin-panel admin-quick-actions">
            <div className="admin-panel-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Common admin tasks</p>
              </div>
            </div>

            <Link to="/admin/services" className="admin-action-link">
              <span className="admin-action-icon">
                <BriefcaseBusiness size={19} />
              </span>
              <span>
                <strong>Manage Services</strong>
                <small>Add, update or deactivate services</small>
              </span>
              <ArrowRight size={17} />
            </Link>

            <Link to="/admin/bookings" className="admin-action-link">
              <span className="admin-action-icon">
                <CalendarCheck size={19} />
              </span>
              <span>
                <strong>Manage Bookings</strong>
                <small>Review and update customer bookings</small>
              </span>
              <ArrowRight size={17} />
            </Link>

            <div className="admin-completion-note">
              <CheckCircle2 size={17} />
              <span>Keep booking statuses updated for customers.</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
