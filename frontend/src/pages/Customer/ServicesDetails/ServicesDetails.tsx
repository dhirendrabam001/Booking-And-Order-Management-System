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

interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  fullDescription: string;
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
      "Professional and responsive websites designed to support your business and online presence.",
    fullDescription:
      "Our website development service helps businesses establish a professional online presence. We focus on responsive layouts, clean design, good performance, and user-friendly experiences across desktop, tablet, and mobile devices.",
    price: 15000,
    duration: "5-7 Days",
    available: true,
  },
  {
    id: 2,
    name: "UI/UX Design",
    category: "Design",
    description:
      "Clean and user-friendly designs that improve the experience of your customers.",
    fullDescription:
      "Our UI/UX design service focuses on creating attractive and easy-to-use digital experiences. We consider user needs, navigation, layout, and visual consistency to make your product simple and enjoyable to use.",
    price: 8000,
    duration: "3-5 Days",
    available: true,
  },
  {
    id: 3,
    name: "Mobile App Development",
    category: "Development",
    description:
      "Modern mobile application development for Android and iOS platforms.",
    fullDescription:
      "Build a mobile application that helps your business connect with customers. Our service focuses on useful features, responsive interfaces, and a smooth experience across supported mobile devices.",
    price: 25000,
    duration: "10-15 Days",
    available: true,
  },
  {
    id: 4,
    name: "Digital Marketing",
    category: "Marketing",
    description:
      "Improve your online visibility and reach more customers through digital marketing.",
    fullDescription:
      "Our digital marketing service helps businesses improve their online presence through planned digital campaigns, audience targeting, and performance monitoring.",
    price: 12000,
    duration: "7 Days",
    available: true,
  },
  {
    id: 5,
    name: "SEO Optimization",
    category: "Marketing",
    description:
      "Improve your website search visibility and attract relevant organic traffic.",
    fullDescription:
      "Our SEO optimization service focuses on improving website structure, content, and search engine visibility to help potential customers discover your business.",
    price: 6000,
    duration: "5 Days",
    available: true,
  },
  {
    id: 6,
    name: "Logo Design",
    category: "Design",
    description:
      "Create a professional brand identity with a unique and memorable logo.",
    fullDescription:
      "Create a recognizable brand identity with a professionally designed logo. The process focuses on your brand values, visual direction, and a design that works across different platforms.",
    price: 4000,
    duration: "2-3 Days",
    available: false,
  },
];

function ServiceDetails() {
  const { id } = useParams<{ id: string }>();

  const service = servicesData.find((item) => item.id === Number(id));

  if (!service) {
    return (
      <div className="service-details-not-found">
        <BriefcaseBusiness size={36} />

        <h3>Service Not Found</h3>

        <p>
          The service you are looking for does not exist or may have been
          removed.
        </p>

        <Link to="/services" className="service-back-btn">
          <ArrowLeft size={16} />
          Back to Services
        </Link>
      </div>
    );
  }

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
                {service.category}
              </span>

              <h2>{service.name}</h2>

              <span
                className={`service-details-status ${
                  service.available ? "available" : "unavailable"
                }`}
              >
                <span className="status-dot"></span>
                {service.available
                  ? "Available for booking"
                  : "Currently unavailable"}
              </span>
            </div>
          </div>

          {/* Description */}
          <section className="service-details-section">
            <h4>About This Service</h4>

            <p>{service.fullDescription}</p>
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
                  <h5>{service.category}</h5>
                </div>
              </div>

              <div className="service-information-item">
                <div className="service-information-icon">
                  <Clock size={18} />
                </div>

                <div>
                  <span>Estimated Duration</span>
                  <h5>{service.duration}</h5>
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
                  <h5>{service.available ? "Active" : "Inactive"}</h5>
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

          <h2>NPR {service.price.toLocaleString("en-IN")}</h2>

          <p className="booking-card-description">
            Starting price for this service
          </p>

          <div className="booking-card-divider"></div>

          <div className="booking-card-detail">
            <span>
              <Clock size={16} />
              Duration
            </span>

            <strong>{service.duration}</strong>
          </div>

          <div className="booking-card-detail">
            <span>
              <Tag size={16} />
              Category
            </span>

            <strong>{service.category}</strong>
          </div>

          <div className="booking-card-divider"></div>

          {service.available ? (
            <Link
              to={`/bookings/create/${service.id}`}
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
