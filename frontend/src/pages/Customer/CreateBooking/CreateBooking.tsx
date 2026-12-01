import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  BriefcaseBusiness,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import "./CreateBooking.css";

interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: string;
  available: boolean;
}

const servicesData: Service[] = [
  {
    id: 1,
    name: "Website Development",
    category: "Development",
    description:
      "Professional and responsive website development for your business.",
    price: 15000,
    duration: "5-7 Days",
    available: true,
  },
  {
    id: 2,
    name: "UI/UX Design",
    category: "Design",
    description: "Clean and user-friendly designs for digital products.",
    price: 8000,
    duration: "3-5 Days",
    available: true,
  },
  {
    id: 3,
    name: "Mobile App Development",
    category: "Development",
    description: "Modern mobile application development for Android and iOS.",
    price: 25000,
    duration: "10-15 Days",
    available: true,
  },
  {
    id: 4,
    name: "Digital Marketing",
    category: "Marketing",
    description: "Improve your online visibility and reach more customers.",
    price: 12000,
    duration: "7 Days",
    available: true,
  },
  {
    id: 5,
    name: "SEO Optimization",
    category: "Marketing",
    description: "Improve your website search visibility and organic traffic.",
    price: 6000,
    duration: "5 Days",
    available: true,
  },
  {
    id: 6,
    name: "Logo Design",
    category: "Design",
    description: "Create a professional and memorable brand identity.",
    price: 4000,
    duration: "2-3 Days",
    available: false,
  },
];

function CreateBooking() {
  const { serviceId } = useParams<{ serviceId: string }>();

  const service = servicesData.find((item) => item.id === Number(serviceId));

  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingDetails, setBookingDetails] = useState("");
  const [message, setMessage] = useState("");

  // Get today's date in YYYY-MM-DD format for the date input.
  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (!service || !service.available) {
      setMessage("This service is currently unavailable.");
      return;
    }

    if (bookingDate < minDate) {
      setMessage("Please select today or a future date.");
      return;
    }

    // API integration will be added later.
    setMessage(
      "Your form is valid. Connect the booking API to submit this booking.",
    );
  };

  if (!service) {
    return (
      <div className="create-booking-not-found">
        <BriefcaseBusiness size={36} />
        <h3>Service Not Found</h3>
        <p>Please select a valid service before creating a booking.</p>

        <Link to="/services" className="create-booking-back-btn">
          <ArrowLeft size={16} />
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <div className="create-booking-page">
      <Link to={`/services/${service.id}`} className="create-booking-back">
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
                Preferred Time <span>*</span>
              </label>

              <div className="booking-input-wrapper">
                <Clock size={18} />

                <input
                  id="bookingTime"
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  required
                />
              </div>

              <small>Select the time that works best for you.</small>
            </div>

            <div className="booking-form-group">
              <label htmlFor="bookingDetails">
                Booking Details <span>*</span>
              </label>

              <textarea
                id="bookingDetails"
                rows={5}
                minLength={10}
                maxLength={1000}
                placeholder="Describe your requirements or provide any additional information..."
                value={bookingDetails}
                onChange={(e) => setBookingDetails(e.target.value)}
                required
              />

              <small>{bookingDetails.length}/1000 characters</small>
            </div>

            {message && (
              <div className="booking-form-message" role="status">
                <CheckCircle2 size={18} />
                <p>{message}</p>
              </div>
            )}

            <button
              type="submit"
              className="create-booking-submit-btn"
              disabled={!service.available}
            >
              Submit Booking Request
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
              <span>{service.category}</span>
            </div>
          </div>

          <p className="booking-summary-description">{service.description}</p>

          <div className="booking-summary-divider"></div>

          <div className="booking-summary-row">
            <span>Service Price</span>
            <strong>NPR {service.price.toLocaleString("en-IN")}</strong>
          </div>

          <div className="booking-summary-row">
            <span>Estimated Duration</span>
            <strong>{service.duration}</strong>
          </div>

          <div className="booking-summary-divider"></div>

          <div className="booking-summary-total">
            <span>Total Price</span>
            <h3>NPR {service.price.toLocaleString("en-IN")}</h3>
          </div>

          {!service.available && (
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
