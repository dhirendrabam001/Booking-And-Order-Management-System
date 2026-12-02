import {
  CalendarDays,
  Clock,
  CheckCircle2,
  ClipboardList,
  ArrowUpRight,
  ArrowRight,
  Plus,
  BriefcaseBusiness,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import "./Dashboard.css";
import useDashboardData from "../../../hooks/useDashboardData.jsx";

const getStatusClass = (status) => {
  switch (status) {
    case "PENDING":
      return "booking-status pending";
    case "CONFIRMED":
      return "booking-status confirmed";
    case "IN_PROGRESS":
      return "booking-status in-progress";
    case "COMPLETED":
      return "booking-status completed";
    case "CANCELLED":
      return "booking-status cancelled";
    default:
      return "booking-status";
  }
};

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

const Dashboard = () => {
  const { dashboard, loading, error } = useDashboardData("customer");
  const user = useSelector((state) => state.auth.user);

  if (!dashboard && loading) {
    return (
      <main className="customer-dashboard" role="status">
        <p>Loading your dashboard...</p>
      </main>
    );
  }

  if (!dashboard && error) {
    return (
      <main className="customer-dashboard" role="alert">
        <p>{error}</p>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="customer-dashboard" role="alert">
        <p>Dashboard data is unavailable.</p>
      </main>
    );
  }

  const statistics = [
    {
      title: "Total Bookings",
      value: dashboard.total,
      description: "All your bookings",
      icon: ClipboardList,
      className: "stat-blue",
    },
    {
      title: "Pending",
      value: dashboard.pending,
      description: "Awaiting confirmation",
      icon: Clock,
      className: "stat-orange",
    },
    {
      title: "Confirmed",
      value: dashboard.confirmed,
      description: "Ready for service",
      icon: CalendarDays,
      className: "stat-purple",
    },
    {
      title: "Completed",
      value: dashboard.completed,
      description: "Successfully completed",
      icon: CheckCircle2,
      className: "stat-green",
    },
  ];
  const recentBookings = dashboard.recentBookings || [];

  return (
    <div className="customer-dashboard">
      {error && (
        <div className="dashboard-error" role="alert">
          {error}
        </div>
      )}

      <div className="dashboard-welcome d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1>
            Welcome back{user?.name ? `, ${user.name}` : ""}!
          </h1>
          <p>Manage your bookings and explore services from your dashboard.</p>
        </div>

        <Link to="/services" className="dashboard-primary-btn">
          <Plus size={18} />
          Book a Service
        </Link>
      </div>

      <div className="row g-3 dashboard-stats">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={item.title}>
              <div className="dashboard-stat-card">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="stat-title">{item.title}</span>
                  <div className={`stat-icon ${item.className}`}>
                    <Icon size={20} />
                  </div>
                </div>
                <h2 className="stat-value">{item.value}</h2>
                <p className="stat-description">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access your frequently used features.</p>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Link to="/services" className="quick-action-card">
              <div className="quick-action-icon">
                <BriefcaseBusiness size={21} />
              </div>
              <div className="quick-action-content">
                <h3>Explore Services</h3>
                <p>Find and book services that match your needs.</p>
              </div>
              <ArrowUpRight size={19} className="quick-action-arrow" />
            </Link>
          </div>

          <div className="col-12 col-md-6">
            <Link to="/my-bookings" className="quick-action-card">
              <div className="quick-action-icon">
                <CalendarDays size={21} />
              </div>
              <div className="quick-action-content">
                <h3>My Bookings</h3>
                <p>View and manage all your service bookings.</p>
              </div>
              <ArrowUpRight size={19} className="quick-action-arrow" />
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Your latest service booking activity.</p>
          </div>
          <Link to="/my-bookings" className="view-all-link">
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="dashboard-table-wrapper">
          <div className="table-responsive">
            <table className="table dashboard-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Service</th>
                  <th>Date &amp; Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length > 0 ? (
                  recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        <span className="booking-id">
                          {formatBookingId(booking._id)}
                        </span>
                      </td>
                      <td>
                        <span className="booking-service">
                          {booking.service?.name || "Service removed"}
                        </span>
                      </td>
                      <td>
                        <div className="booking-date">
                          {formatDate(booking.bookingDate)}
                        </div>
                        <div className="booking-time">
                          {formatTime(booking.bookingTime)}
                        </div>
                      </td>
                      <td>
                        <span className="booking-amount">
                          NPR{" "}
                          {Number(booking.servicePrice || 0).toLocaleString(
                            "en-IN",
                          )}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusClass(booking.status)}>
                          {booking.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5}>
                      <div className="dashboard-empty-state">
                        <ClipboardList size={30} />
                        <h3>No bookings yet</h3>
                        <p>Start by exploring available services.</p>
                        <Link to="/services" className="dashboard-primary-btn">
                          Browse Services
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
