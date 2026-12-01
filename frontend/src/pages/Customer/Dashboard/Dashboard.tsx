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
import "./Dashboard.css";

interface Booking {
  id: string;
  service: string;
  date: string;
  time: string;
  amount: number;
  status: "PENDING" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
}

const Dashboard = () => {
  // Temporary dashboard statistics
  const statistics = [
    {
      title: "Total Bookings",
      value: "12",
      description: "All your bookings",
      icon: ClipboardList,
      className: "stat-blue",
    },
    {
      title: "Pending",
      value: "03",
      description: "Awaiting confirmation",
      icon: Clock,
      className: "stat-orange",
    },
    {
      title: "Confirmed",
      value: "04",
      description: "Ready for service",
      icon: CalendarDays,
      className: "stat-purple",
    },
    {
      title: "Completed",
      value: "05",
      description: "Successfully completed",
      icon: CheckCircle2,
      className: "stat-green",
    },
  ];

  // Temporary booking data
  const recentBookings: Booking[] = [
    {
      id: "BK-1001",
      service: "Website Development",
      date: "Dec 03, 2026",
      time: "10:00 AM",
      amount: 15000,
      status: "CONFIRMED",
    },
    {
      id: "BK-1002",
      service: "UI/UX Design",
      date: "Dec 05, 2026",
      time: "11:30 AM",
      amount: 8000,
      status: "PENDING",
    },
    {
      id: "BK-1003",
      service: "Digital Marketing",
      date: "Nov 25, 2026",
      time: "02:00 PM",
      amount: 12000,
      status: "COMPLETED",
    },
    {
      id: "BK-1004",
      service: "Mobile App Development",
      date: "Dec 08, 2026",
      time: "09:30 AM",
      amount: 25000,
      status: "IN_PROGRESS",
    },
  ];

  const getStatusClass = (status: Booking["status"]) => {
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

  return (
    <div className="customer-dashboard">
      {/* Welcome Section */}
      <div className="dashboard-welcome d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1>Welcome back, Dhirendra!</h1>
          <p>Manage your bookings and explore services from your dashboard.</p>
        </div>

        <Link to="/services" className="dashboard-primary-btn">
          <Plus size={18} />
          Book a Service
        </Link>
      </div>

      {/* Statistics */}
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

      {/* Quick Actions */}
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

      {/* Recent Bookings */}
      <div className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Keep track of your latest service requests.</p>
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
                  <th>Date & Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentBookings.length > 0 ? (
                  recentBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <span className="booking-id">{booking.id}</span>
                      </td>

                      <td>
                        <span className="booking-service">
                          {booking.service}
                        </span>
                      </td>

                      <td>
                        <div className="booking-date">{booking.date}</div>
                        <div className="booking-time">{booking.time}</div>
                      </td>

                      <td>
                        <span className="booking-amount">
                          NPR {booking.amount.toLocaleString("en-IN")}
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
                        <p>Start by exploring our available services.</p>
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
