import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Power,
  BriefcaseBusiness,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import CreateServiceModal from "../../../ui/CreateServiceModal.jsx";
import "./ManageServices.css";
import useGetServicesList from "../../../hooks/useGetServicesList.jsx";
import useServiceActions from "../../../hooks/useServiceActions.jsx";
import { useSelector } from "react-redux";

const ManageServices = () => {
  const { loading, error } = useGetServicesList();
  const { updateServiceStatus, deleteService } = useServiceActions();
  const { allServices } = useSelector((store) => store.services);

  const services = allServices || [];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [isMutatingServices, setIsMutatingServices] = useState(false);

  const filteredServices = useMemo(() => {
    const result = services.filter((service) => {
      const matchesSearch = [service.name, service.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && service.isActive) ||
        (statusFilter === "INACTIVE" && !service.isActive) ||
        (statusFilter === "AVAILABLE" && service.isAvailable) ||
        (statusFilter === "UNAVAILABLE" && !service.isAvailable);

      return matchesSearch && matchesStatus;
    });

    return result.sort((first, second) => {
      if (sortBy === "name") return first.name.localeCompare(second.name);
      if (sortBy === "price-low") return first.price - second.price;
      if (sortBy === "price-high") return second.price - first.price;
      return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
    });
  }, [services, search, statusFilter, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleServices = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const firstVisibleService =
    filteredServices.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastVisibleService = Math.min(
    currentPage * pageSize,
    filteredServices.length,
  );

  const activeCount = services.filter((service) => service.isActive).length;
  const availableCount = services.filter(
    (service) => service.isActive && service.isAvailable,
  ).length;
  const inactiveCount = services.filter((service) => !service.isActive).length;

  const openAddModal = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  const toggleActive = async (service) => {
    const action = service.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this service?`)) {
      return;
    }

    const serviceId = service._id || service.id;
    setIsMutatingServices(true);

    try {
      await updateServiceStatus(serviceId, { isActive: !service.isActive });
    } finally {
      setIsMutatingServices(false);
    }
  };

  const toggleAvailability = async (service) => {
    const serviceId = service._id || service.id;
    setIsMutatingServices(true);

    try {
      await updateServiceStatus(serviceId, {
        isAvailable: !service.isAvailable,
      });
    } finally {
      setIsMutatingServices(false);
    }
  };

  const handleDelete = async (service) => {
    if (
      !window.confirm(
        `Delete "${service.name}" permanently? This action cannot be undone.`,
      )
    ) {
      return;
    }

    const serviceId = service._id || service.id;
    setIsMutatingServices(true);

    try {
      await deleteService(serviceId);
    } finally {
      setIsMutatingServices(false);
    }
  };

  const formatPrice = (price) =>
    `NPR ${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <div className="manage-services">
      {/* Page heading */}
      <div className="manage-services-heading">
        <div>
          <h1>Manage Services</h1>
          <p>Create, update and manage the services offered to customers.</p>
        </div>

        <button
          type="button"
          className="service-add-btn"
          onClick={openAddModal}
          disabled={isMutatingServices}
        >
          <Plus size={18} />
          Add New Service
        </button>
      </div>

      {/* Statistics */}
      <div className="row g-3 service-stats-row">
        <div className="col-12 col-sm-4">
          <div className="service-stat-card">
            <span>Total Services</span>
            <strong>{services.length}</strong>
            <BriefcaseBusiness size={20} />
          </div>
        </div>

        <div className="col-12 col-sm-4">
          <div className="service-stat-card">
            <span>Active Services</span>
            <strong>{activeCount}</strong>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="col-12 col-sm-4">
          <div className="service-stat-card">
            <span>Inactive Services</span>
            <strong>{inactiveCount}</strong>
            <AlertCircle size={20} />
          </div>
        </div>
      </div>

      {/* Service list */}
      <section className="service-management-panel">
        <div className="service-list-heading">
          <div>
            <h3>All Services</h3>
            <p>
              {availableCount} active services currently available for booking
            </p>
          </div>
        </div>

        {/* Search and filter */}
        <div className="service-toolbar">
          <div className="service-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search services..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="service-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All Services</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>

          <select
            className="service-filter"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setPage(1);
            }}
            aria-label="Sort services"
          >
            <option value="newest">Newest</option>
            <option value="name">Name</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
          </select>
        </div>

        {/* Table */}
        <div className="service-table-wrapper">
          <table className="service-management-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleServices.map((service) => (
                <tr key={service._id || service.id}>
                  <td>
                    <div className="service-name-cell">
                      <strong>{service.name}</strong>
                      <span>{service.description}</span>
                    </div>
                  </td>

                  <td>
                    <span className="service-category">
                      {service.category || "-"}
                    </span>
                  </td>

                  <td className="service-price">
                    {formatPrice(service.price)}
                  </td>

                  <td>{service.duration || "-"}</td>

                  <td>
                    <button
                      className={`service-availability ${
                        service.isAvailable ? "is-available" : "not-available"
                      }`}
                      onClick={() => toggleAvailability(service)}
                      disabled={!service.isActive || isMutatingServices}
                      title="Change availability"
                    >
                      {service.isAvailable ? "Available" : "Unavailable"}
                    </button>
                  </td>

                  <td>
                    <span
                      className={`service-active-status ${
                        service.isActive ? "active" : "inactive"
                      }`}
                    >
                      {service.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className="service-action-buttons">
                      <button
                        className="service-edit-btn"
                        onClick={() => openEditModal(service)}
                        disabled={isMutatingServices}
                        title="Edit service"
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className={`service-toggle-btn ${
                          service.isActive ? "deactivate" : "activate"
                        }`}
                        onClick={() => toggleActive(service)}
                        disabled={isMutatingServices}
                        title={service.isActive ? "Deactivate" : "Activate"}
                        aria-label={`${service.isActive ? "Deactivate" : "Activate"} ${service.name}`}
                      >
                        <Power size={16} />
                      </button>

                      <button
                        className="service-delete-btn"
                        onClick={() => handleDelete(service)}
                        disabled={isMutatingServices}
                        title="Delete service"
                        aria-label={`Delete ${service.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {loading ? (
          <div className="service-empty-state" role="status">
            <p>Loading services...</p>
          </div>
        ) : error ? (
          <div className="service-empty-state" role="alert">
            <p>{error}</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="service-empty-state">
            <BriefcaseBusiness size={32} />
            <h4>No services found</h4>
            <p>Try changing your search or filter.</p>
          </div>
        ) : null}

        <div className="service-table-footer">
          Showing {firstVisibleService}-{lastVisibleService} of{" "}
          {filteredServices.length} filtered services ({services.length} total)
        </div>

        {filteredServices.length > pageSize && (
          <nav
            className="service-management-pagination"
            aria-label="Service management pages"
          >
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
      </section>

      <CreateServiceModal
        isOpen={isModalOpen}
        service={editingService}
        onClose={closeModal}
      />
    </div>
  );
};

export default ManageServices;
