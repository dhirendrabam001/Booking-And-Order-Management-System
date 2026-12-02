import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import "./ServicesDetails.css";
import useGetServiceDetails from "../../../hooks/useGetServiceDetails.jsx";

function ServiceDetails() {
  const { id } = useParams();
  const { service, loading, error } = useGetServiceDetails(id);

  if (loading) {
    return (
      <div className="service-details-not-found" role="status">
        <p>Loading service details...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div
        className="service-details-not-found"
        role={error ? "alert" : undefined}
      >
        <BriefcaseBusiness size={36} />

        <h3>{error ? "Unable to Load Service" : "Service Not Found"}</h3>

        <p>
          {error ||
            "The service you are looking for does not exist or may have been removed."}
        </p>

        <Link to="/services" className="service-back-btn">
          <ArrowLeft size={16} />
          Back to Services
        </Link>
      </div>
    );
  }

  const serviceId = service._id || service.id;
  const isAvailable = service.isActive && service.isAvailable;
  const category = service.category || "Not specified";
  const duration = service.duration || "To be confirmed";

  return (
    <div className="service-details-page">
      {/* Back Navigation */}
      <Link to="/services" className="service-details-back">
        <ArrowLeft size={17} />
        Back to Services
      </Link>

      {/* Main Content */}
      <div className="service-details-layout">
        <div className="service-details-main">
          <div className="service-details-heading">
            <div className="service-details-icon">
              <BriefcaseBusiness size={27} />
            </div>

            <div>
              <span className="service-details-category">
                {category}
              </span>

              <h2>{service.name}</h2>

              <span
                className={`service-details-status ${
                  isAvailable ? "available" : "unavailable"
                }`}
              >
                <span className="status-dot"></span>
                {isAvailable
                  ? "Available for booking"
                  : "Currently unavailable"}
              </span>
            </div>
          </div>

          {/* Description */}
          <section className="service-details-section">
            <h4>About This Service</h4>

            <p>{service.description}</p>
          </section>

          {/* Service Information */}
          <section className="service-details-section">
            <h4>Service Information</h4>

            <div className="service-information-grid">
              <div className="service-information-item">
                <div className="service-information-icon">
                  <Tag size={18} />
                </div>

                <div>
                  <span>Category</span>
                  <h5>{category}</h5>
                </div>
              </div>

              <div className="service-information-item">
                <div className="service-information-icon">
                  <Clock size={18} />
                </div>

                <div>
                  <span>Estimated Duration</span>
                  <h5>{duration}</h5>
                </div>
              </div>

              <div className="service-information-item">
                <div className="service-information-icon">
                  <CalendarDays size={18} />
                </div>

                <div>
                  <span>Booking Type</span>
                  <h5>Scheduled Booking</h5>
                </div>
              </div>

              <div className="service-information-item">
                <div className="service-information-icon">
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <span>Service Status</span>
                  <h5>{service.isActive ? "Active" : "Inactive"}</h5>
                </div>
              </div>
            </div>
          </section>

          {/* Booking Note */}
          <div className="service-details-note">
            <CheckCircle2 size={19} />

            <p>
              Your booking request will be submitted for confirmation. You can
              track its status from your My Bookings page.
            </p>
          </div>
        </div>

        {/* Booking Card */}
        <aside className="service-booking-card">
          <span className="booking-card-label">SERVICE PRICE</span>

          <h2>NPR {Number(service.price || 0).toLocaleString("en-IN")}</h2>

          <p className="booking-card-description">
            Starting price for this service
          </p>

          <div className="booking-card-divider"></div>

          <div className="booking-card-detail">
            <span>
              <Clock size={16} />
              Duration
            </span>

            <strong>{duration}</strong>
          </div>

          <div className="booking-card-detail">
            <span>
              <Tag size={16} />
              Category
            </span>

            <strong>{category}</strong>
          </div>

          <div className="booking-card-divider"></div>

          {isAvailable ? (
            <Link
              to={`/bookings/create/${serviceId}`}
              className="service-details-book-btn"
            >
              Book This Service
              <ArrowRight size={17} />
            </Link>
          ) : (
            <button
              className="service-details-book-btn unavailable-btn"
              disabled
            >
              Currently Unavailable
            </button>
          )}

          <p className="booking-card-footer">
            <ShieldCheck size={15} />
            Secure booking process
          </p>
        </aside>
      </div>
    </div>
  );
}

export default ServiceDetails;
