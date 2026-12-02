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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./Services.css";
import useGetServicesList from "../../../hooks/useGetServicesList.jsx";
import { useSelector } from "react-redux";

function Services() {
  const { loading, error } = useGetServicesList();
  const { allServices } = useSelector((store) => store.services);
  const services = allServices || [];
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        services.map((service) => service.category).filter(Boolean),
      ),
    ],
    [services],
  );

  const filteredServices = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const result = services.filter((service) => {
      const matchesSearch =
        !normalizedSearch ||
        [service.name, service.description, service.category].some((value) =>
          (value || "").toLowerCase().includes(normalizedSearch),
        );

      const matchesCategory =
        selectedCategory === "All" || service.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    return result.sort((first, second) => {
      if (sortBy === "name") {
        return (first.name || "").localeCompare(second.name || "");
      }
      if (sortBy === "price-low") {
        return Number(first.price || 0) - Number(second.price || 0);
      }
      if (sortBy === "price-high") {
        return Number(second.price || 0) - Number(first.price || 0);
      }
      return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
    });
  }, [services, searchTerm, selectedCategory, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleServices = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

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
            type="search"
            aria-label="Search services by name, description, or category"
            placeholder="Search name, description, or category..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="services-category-filter">
          <SlidersHorizontal size={18} />

          <select
            aria-label="Filter services by category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>

        <div className="services-category-filter">
          <label htmlFor="services-sort">Sort by</label>
          <select
            id="services-sort"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Newest</option>
            <option value="name">Name</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
          </select>
        </div>
      </div>

      {/* Results Heading */}
      <div className="services-results-header">
        <div>
          <h4>Available Services</h4>
          <p>
            {loading
              ? "Loading services..."
              : error
                ? "Services could not be loaded."
                : `${filteredServices.length} services found`}
          </p>
        </div>
        {(searchTerm || selectedCategory !== "All") && (
          <button
            type="button"
            className="services-clear-filters"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
              setPage(1);
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Service Cards */}
      {loading ? (
        <div className="services-empty-state" role="status">
          <p>Loading services...</p>
        </div>
      ) : error ? (
        <div className="services-empty-state" role="alert">
          <p>{error}</p>
        </div>
      ) : filteredServices.length > 0 ? (
        <div className="services-grid">
          {visibleServices.map((service) => {
            const isAvailable = service.isActive && service.isAvailable;
            const serviceId = service._id || service.id;

            return (
              <div className="service-card" key={serviceId}>
                <div className="service-card-top">
                  <div className="service-icon">
                    <BriefcaseBusiness size={22} />
                  </div>

                  <span
                    className={`service-availability ${
                      isAvailable ? "available" : "unavailable"
                    }`}
                  >
                    {isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div className="service-card-content">
                  <span className="service-category">
                    {service.category || "Service"}
                  </span>

                  <h5>{service.name}</h5>

                  <p>{service.description}</p>
                </div>

                <div className="service-card-info">
                  <div>
                    <span className="service-info-label">Starting Price</span>
                    <h4>
                      NPR {Number(service.price || 0).toLocaleString("en-IN")}
                    </h4>
                  </div>

                  <div className="service-duration">
                    <Clock size={15} />
                    <span>{service.duration || "To be confirmed"}</span>
                  </div>
                </div>

                <div className="service-card-actions">
                  <Link
                    to={`/services/${serviceId}`}
                    className="service-details-btn"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>

                  <Link
                    to={`/bookings/create/${serviceId}`}
                    className={`service-book-btn ${
                      !isAvailable ? "disabled" : ""
                    }`}
                    onClick={(e) => {
                      if (!isAvailable) e.preventDefault();
                    }}
                    aria-disabled={!isAvailable}
                    tabIndex={isAvailable ? 0 : -1}
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            );
          })}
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
              setPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {!loading && !error && filteredServices.length > pageSize && (
        <nav className="services-pagination" aria-label="Services pages">
          <button
            type="button"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <span>
            Page {currentPage} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage === pageCount}
            aria-label="Next page"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}

export default Services;
