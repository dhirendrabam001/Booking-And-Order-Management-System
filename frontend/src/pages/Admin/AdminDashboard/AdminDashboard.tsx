import {
  Users,
  BriefcaseBusiness,
  CalendarCheck,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  Eye,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

interface Booking {
  id: string;
  customer: string;
  service: string;
  date: string;
  amount: number;
  status: "PENDING" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
}

const recentBookings: Booking[] = [
  {
    id: "BK-1001",
    customer: "John Smith",
    service: "Website Development",
    date: "Dec 03, 2026",
    amount: 15000,
    status: "CONFIRMED",
  },
  {
    id: "BK-1002",
    customer: "Sarah Johnson",
    service: "UI/UX Design",
    date: "Dec 05, 2026",
    amount: 8000,
    status: "PENDING",
  },
  {
    id: "BK-1003",
    customer: "Michael Brown",
    service: "Digital Marketing",
    date: "Dec 06, 2026",
    amount: 12000,
    status: "IN_PROGRESS",
  },
  {
    id: "BK-1004",
    customer: "Emily Davis",
    service: "Mobile App Development",
    date: "Dec 08, 2026",
    amount: 25000,
    status: "COMPLETED",
  },
];

const popularServices = [
  { name: "Website Development", bookings: 24, percentage: 85 },
  { name: "UI/UX Design", bookings: 18, percentage: 65 },
  { name: "Digital Marketing", bookings: 15, percentage: 50 },
  { name: "Mobile App Development", bookings: 10, percentage: 35 },
];

const formatAmount = (amount: number) =>
  `NPR ${amount.toLocaleString("en-IN")}`;

const getStatusClass = (status: Booking["status"]) => {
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

function AdminDashboard() {
  const stats = [
    {
      title: "Total Users",
      value: "248",
      change: "+12%",
      icon: Users,
      className: "users",
    },
    {
      title: "Total Services",
      value: "18",
      change: "+3",
      icon: BriefcaseBusiness,
      className: "services",
    },
    {
      title: "Total Bookings",
      value: "156",
      change: "+18%",
      icon: CalendarCheck,
      className: "bookings",
    },
    {
      title: "Total Revenue",
      value: "NPR 4.8L",
      change: "+15%",
      icon: CircleDollarSign,
      className: "revenue",
    },
  ];

  return (
    <div className="admin-dashboard">
      {/* Page heading */}
      <div className="admin-page-heading">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Overview of your services, customers and bookings.</p>
        </div>

        <Link to="/admin/services" className="admin-primary-btn">
          <BriefcaseBusiness size={17} />
          Manage Services
        </Link>
      </div>

      {/* Statistics */}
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
                  <span className="admin-stat-change">
                    <ArrowUpRight size={14} />
                    {stat.change}
                  </span>
                </div>

                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking overview */}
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
                  {recentBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className="admin-booking-id">{booking.id}</td>
                      <td>{booking.customer}</td>
                      <td>{booking.service}</td>
                      <td>{formatAmount(booking.amount)}</td>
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
                          aria-label={`View ${booking.id}`}
                        >
                          <Eye size={16} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-mobile-bookings">
              {recentBookings.map((booking) => (
                <div className="admin-mobile-booking" key={booking.id}>
                  <div>
                    <strong>{booking.service}</strong>
                    <span>
                      {booking.id} · {booking.customer}
                    </span>
                    <span>{booking.date}</span>
                  </div>
                  <div className="admin-mobile-booking-right">
                    <strong>{formatAmount(booking.amount)}</strong>
                    <span
                      className={`admin-status ${getStatusClass(
                        booking.status,
                      )}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Quick overview */}
        <div className="col-12 col-lg-4">
          <section className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Booking Summary</h3>
                <p>Current booking status</p>
              </div>
              <Clock3 size={19} className="admin-heading-icon" />
            </div>

            <div className="admin-summary-item">
              <div className="admin-summary-label">
                <span className="summary-dot pending-dot" />
                Pending
              </div>
              <strong>12</strong>
            </div>

            <div className="admin-summary-item">
              <div className="admin-summary-label">
                <span className="summary-dot confirmed-dot" />
                Confirmed
              </div>
              <strong>28</strong>
            </div>

            <div className="admin-summary-item">
              <div className="admin-summary-label">
                <span className="summary-dot progress-dot" />
                In Progress
              </div>
              <strong>16</strong>
            </div>

            <div className="admin-summary-item">
              <div className="admin-summary-label">
                <span className="summary-dot completed-dot" />
                Completed
              </div>
              <strong>95</strong>
            </div>

            <div className="admin-summary-item">
              <div className="admin-summary-label">
                <span className="summary-dot cancelled-dot" />
                Cancelled
              </div>
              <strong>5</strong>
            </div>

            <Link to="/admin/bookings" className="admin-summary-link">
              Manage bookings <ArrowRight size={15} />
            </Link>
          </section>
        </div>
      </div>

      {/* Popular services and quick actions */}
      <div className="row g-3 admin-bottom-row">
        <div className="col-12 col-lg-7">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Popular Services</h3>
                <p>Services with the most bookings</p>
              </div>
              <Link to="/admin/services" className="admin-text-link">
                View all <ArrowRight size={15} />
              </Link>
            </div>

            <div className="popular-services-list">
              {popularServices.map((service) => (
                <div className="popular-service" key={service.name}>
                  <div className="popular-service-info">
                    <strong>{service.name}</strong>
                    <span>{service.bookings} bookings</span>
                  </div>

                  <div className="popular-service-progress">
                    <div>
                      <span style={{ width: `${service.percentage}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
}

export default AdminDashboard;
