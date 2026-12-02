import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import "./CreateBooking.css";
import useGetServiceDetails from "../../../hooks/useGetServiceDetails.jsx";
import useBookingActions from "../../../hooks/useBookingActions.jsx";
import { showError } from "../../../utils/toast";

const getKathmanduDateTime = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type)?.value || "";

  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    time: `${part("hour")}:${part("minute")}`,
  };
};

function CreateBooking() {
  const { serviceId } = useParams();
  const { service, loading, error } = useGetServiceDetails(serviceId);
  const navigate = useNavigate();
  const { createBooking } = useBookingActions();
  const isAvailable = Boolean(service?.isActive && service?.isAvailable);

  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingDetails, setBookingDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { date: minDate, time: currentKathmanduTime } = getKathmanduDateTime();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!service || !isAvailable) {
      showError("This service is currently unavailable.");
      return;
    }

    const now = getKathmanduDateTime();
    if (
      bookingDate < now.date ||
      (bookingDate === now.date && bookingTime <= now.time)
    ) {
      showError("Please select a future date and time.");
      return;
    }

    if (bookingDetails.length > 500) {
      showError("Booking details must be 500 characters or fewer.");
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createBooking({
        serviceId: service._id || service.id,
        bookingDate,
        bookingTime,
        details: bookingDetails.trim(),
      });

      if (booking) navigate("/my-bookings");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="create-booking-not-found" role="status">
        <p>Loading service...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div
        className="create-booking-not-found"
        role={error ? "alert" : undefined}
      >
        <BriefcaseBusiness size={36} />
        <h3>{error ? "Unable to Load Service" : "Service Not Found"}</h3>
        <p>
          {error || "Please select a valid service before creating a booking."}
        </p>

        <Link to="/services" className="create-booking-back-btn">
          <ArrowLeft size={16} />
          Browse Services
        </Link>
      </div>
    );
  }

  const serviceUrlId = service._id || service.id;

  return (
    <div className="create-booking-page">
      <Link to={`/services/${serviceUrlId}`} className="create-booking-back">
        <ArrowLeft size={17} />
        Back to Service Details
      </Link>

      <div className="create-booking-header">
        <div>
          <span className="create-booking-eyebrow">BOOK A SERVICE</span>

          <h2>Create Your Booking</h2>

          <p>
            Select your preferred date and time and provide the required
            details.
          </p>
        </div>
      </div>

      <div className="create-booking-layout">
        {/* Booking Form */}
        <div className="create-booking-form-card">
          <div className="create-booking-section-heading">
            <div className="create-booking-heading-icon">
              <CalendarDays size={20} />
            </div>

            <div>
              <h4>Booking Information</h4>
              <p>Enter your preferred booking schedule.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="booking-form-group">
              <label htmlFor="bookingDate">
                Booking Date <span>*</span>
              </label>

              <div className="booking-input-wrapper">
                <CalendarDays size={18} />

                <input
                  id="bookingDate"
                  type="date"
                  min={minDate}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="booking-form-group">
              <label htmlFor="bookingTime">
                Preferred Time (Nepal Time) <span>*</span>
              </label>

              <div className="booking-input-wrapper">
                <Clock size={18} />

                <input
                  id="bookingTime"
                  type="time"
                  step="60"
                  min={bookingDate === minDate ? currentKathmanduTime : undefined}
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  required
                />
              </div>

              <small>Times are interpreted as Nepal Time (NPT).</small>
            </div>

            <div className="booking-form-group">
              <label htmlFor="bookingDetails">
                Booking Details (optional)
              </label>

              <textarea
                id="bookingDetails"
                rows={5}
                maxLength={500}
                placeholder="Describe your requirements or provide any additional information..."
                value={bookingDetails}
                onChange={(e) => setBookingDetails(e.target.value)}
              />

              <small>{bookingDetails.length}/500 characters</small>
            </div>

            <button
              type="submit"
              className="create-booking-submit-btn"
              disabled={!isAvailable || isSubmitting}
            >
              {isSubmitting ? "Submitting booking..." : "Submit Booking Request"}
            </button>

            <p className="booking-form-footer">
              <ShieldCheck size={15} />
              Your booking details will be handled securely.
            </p>
          </form>
        </div>

        {/* Service Summary */}
        <aside className="booking-summary-card">
          <h4>Booking Summary</h4>
          <p className="booking-summary-subtitle">
            Review your selected service.
          </p>

          <div className="booking-summary-service">
            <div className="booking-summary-icon">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <h5>{service.name}</h5>
              <span>{service.category || "Not specified"}</span>
            </div>
          </div>

          <p className="booking-summary-description">{service.description}</p>

          <div className="booking-summary-divider"></div>

          <div className="booking-summary-row">
            <span>Service Price</span>
            <strong>
              NPR {Number(service.price || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="booking-summary-row">
            <span>Estimated Duration</span>
            <strong>{service.duration || "To be confirmed"}</strong>
          </div>

          <div className="booking-summary-divider"></div>

          <div className="booking-summary-total">
            <span>Total Price</span>
            <h3>
              NPR {Number(service.price || 0).toLocaleString("en-IN")}
            </h3>
          </div>

          {!isAvailable && (
            <p className="booking-unavailable-message">
              This service is currently unavailable for booking.
            </p>
          )}

          <div className="booking-summary-note">
            <ShieldCheck size={17} />
            <p>
              Your request will initially have a PENDING status. The
              administrator can review and confirm it.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreateBooking;
