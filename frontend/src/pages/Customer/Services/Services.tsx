import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Clock,
  ArrowRight,
  CalendarDays,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";
import "./Services.css";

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
      "Professional and responsive websites designed to support your business and online presence.",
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
    price: 4000,
    duration: "2-3 Days",
    available: false,
  },
];

function Services() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Development", "Design", "Marketing"];

  const filteredServices = useMemo(() => {
    return servicesData.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || service.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div className="services-page">
      {/* Page Header */}
      <div className="services-page-header">
        <div>
          <span className="services-eyebrow">
            <Sparkles size={14} />
            OUR SERVICES
          </span>

          <h2>Explore Services</h2>

          <p>Find the right service for your needs and book it easily.</p>
        </div>

        <Link to="/my-bookings" className="services-bookings-btn">
          <CalendarDays size={17} />
          My Bookings
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="services-filter-card">
        <div className="services-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="services-category-filter">
          <SlidersHorizontal size={18} />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Heading */}
      <div className="services-results-header">
        <div>
          <h4>Available Services</h4>
          <p>{filteredServices.length} services found</p>
        </div>
      </div>

      {/* Service Cards */}
      {filteredServices.length > 0 ? (
        <div className="services-grid">
          {filteredServices.map((service) => (
            <div className="service-card" key={service.id}>
              <div className="service-card-top">
                <div className="service-icon">
                  <BriefcaseBusiness size={22} />
                </div>

                <span
                  className={`service-availability ${
                    service.available ? "available" : "unavailable"
                  }`}
                >
                  {service.available ? "Available" : "Unavailable"}
                </span>
              </div>

              <div className="service-card-content">
                <span className="service-category">{service.category}</span>

                <h5>{service.name}</h5>

                <p>{service.description}</p>
              </div>

              <div className="service-card-info">
                <div>
                  <span className="service-info-label">Starting Price</span>
                  <h4>NPR {service.price.toLocaleString("en-IN")}</h4>
                </div>

                <div className="service-duration">
                  <Clock size={15} />
                  <span>{service.duration}</span>
                </div>
              </div>

              <div className="service-card-actions">
                <Link
                  to={`/services/${service.id}`}
                  className="service-details-btn"
                >
                  View Details
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to={`/bookings/create/${service.id}`}
                  className={`service-book-btn ${
                    !service.available ? "disabled" : ""
                  }`}
                  onClick={(e) => {
                    if (!service.available) e.preventDefault();
                  }}
                  aria-disabled={!service.available}
                  tabIndex={service.available ? 0 : -1}
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="services-empty-state">
          <div className="services-empty-icon">
            <Search size={26} />
          </div>

          <h5>No services found</h5>

          <p>Try changing your search or selecting a different category.</p>

          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default Services;
