import { useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Power,
  X,
  BriefcaseBusiness,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "./ManageServices.css";

interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: string;
  isAvailable: boolean;
  isActive: boolean;
}

interface ServiceForm {
  name: string;
  category: string;
  description: string;
  price: string;
  duration: string;
  isAvailable: boolean;
}

const initialServices: Service[] = [
  {
    id: 1,
    name: "Website Development",
    category: "Development",
    description: "Professional and responsive business website development.",
    price: 15000,
    duration: "5-7 Days",
    isAvailable: true,
    isActive: true,
  },
  {
    id: 2,
    name: "UI/UX Design",
    category: "Design",
    description: "Modern user interface and user experience design.",
    price: 8000,
    duration: "3-5 Days",
    isAvailable: true,
    isActive: true,
  },
  {
    id: 3,
    name: "Mobile App Development",
    category: "Development",
    description: "Custom mobile application development services.",
    price: 25000,
    duration: "10-15 Days",
    isAvailable: true,
    isActive: true,
  },
  {
    id: 4,
    name: "Digital Marketing",
    category: "Marketing",
    description: "Digital marketing solutions for business growth.",
    price: 12000,
    duration: "7 Days",
    isAvailable: false,
    isActive: true,
  },
  {
    id: 5,
    name: "SEO Optimization",
    category: "Marketing",
    description: "Improve website visibility in search engines.",
    price: 6000,
    duration: "5 Days",
    isAvailable: true,
    isActive: false,
  },
];

const emptyForm: ServiceForm = {
  name: "",
  category: "",
  description: "",
  price: "",
  duration: "",
  isAvailable: true,
};

function ManageServices() {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<ServiceForm>(emptyForm);
  const [error, setError] = useState("");

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(search.toLowerCase()) ||
        service.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && service.isActive) ||
        (statusFilter === "INACTIVE" && !service.isActive) ||
        (statusFilter === "AVAILABLE" && service.isAvailable) ||
        (statusFilter === "UNAVAILABLE" && !service.isAvailable);

      return matchesSearch && matchesStatus;
    });
  }, [services, search, statusFilter]);

  const activeCount = services.filter((service) => service.isActive).length;
  const availableCount = services.filter(
    (service) => service.isActive && service.isAvailable,
  ).length;
  const inactiveCount = services.filter((service) => !service.isActive).length;

  const openAddModal = () => {
    setEditingService(null);
    setFormData(emptyForm);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      category: service.category,
      description: service.description,
      price: String(service.price),
      duration: service.duration,
      isAvailable: service.isAvailable,
    });
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
    setFormData(emptyForm);
    setError("");
  };

  const handleInputChange = (
    field: keyof ServiceForm,
    value: string | boolean,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const price = Number(formData.price);

    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    if (!formData.duration.trim()) {
      setError("Please enter the estimated service duration.");
      return;
    }

    if (editingService) {
      setServices((previous) =>
        previous.map((service) =>
          service.id === editingService.id
            ? {
                ...service,
                name: formData.name.trim(),
                category: formData.category,
                description: formData.description.trim(),
                price,
                duration: formData.duration.trim(),
                isAvailable: formData.isAvailable,
              }
            : service,
        ),
      );
    } else {
      const newService: Service = {
        id: Date.now(),
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        price,
        duration: formData.duration.trim(),
        isAvailable: formData.isAvailable,
        isActive: true,
      };

      setServices((previous) => [newService, ...previous]);
    }

    closeModal();
  };

  const toggleActive = (id: number) => {
    const service = services.find((item) => item.id === id);
    if (!service) return;

    const action = service.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this service?`)) {
      return;
    }

    setServices((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item,
      ),
    );
  };

  const toggleAvailability = (id: number) => {
    setServices((previous) =>
      previous.map((service) =>
        service.id === id
          ? { ...service, isAvailable: !service.isAvailable }
          : service,
      ),
    );
  };

  const formatPrice = (price: number) => `NPR ${price.toLocaleString("en-IN")}`;

  return (
    <div className="manage-services">
      {/* Page heading */}
      <div className="manage-services-heading">
        <div>
          <h1>Manage Services</h1>
          <p>Create, update and manage the services offered to customers.</p>
        </div>

        <button className="service-add-btn" onClick={openAddModal}>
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
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="service-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Services</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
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
              {filteredServices.map((service) => (
                <tr key={service.id}>
                  <td>
                    <div className="service-name-cell">
                      <strong>{service.name}</strong>
                      <span>{service.description}</span>
                    </div>
                  </td>

                  <td>
                    <span className="service-category">{service.category}</span>
                  </td>

                  <td className="service-price">
                    {formatPrice(service.price)}
                  </td>

                  <td>{service.duration}</td>

                  <td>
                    <button
                      className={`service-availability ${
                        service.isAvailable ? "is-available" : "not-available"
                      }`}
                      onClick={() => toggleAvailability(service.id)}
                      disabled={!service.isActive}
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
                        title="Edit service"
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className={`service-toggle-btn ${
                          service.isActive ? "deactivate" : "activate"
                        }`}
                        onClick={() => toggleActive(service.id)}
                        title={service.isActive ? "Deactivate" : "Activate"}
                        aria-label={`${service.isActive ? "Deactivate" : "Activate"} ${service.name}`}
                      >
                        <Power size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {filteredServices.length === 0 && (
          <div className="service-empty-state">
            <BriefcaseBusiness size={32} />
            <h4>No services found</h4>
            <p>Try changing your search or filter.</p>
          </div>
        )}

        <div className="service-table-footer">
          Showing {filteredServices.length} of {services.length} services
        </div>
      </section>

      {/* Add / Edit modal */}
      {isModalOpen && (
        <div className="service-modal-backdrop" onClick={closeModal}>
          <div
            className="service-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="service-modal-heading">
              <div>
                <h3>{editingService ? "Edit Service" : "Add New Service"}</h3>
                <p>
                  {editingService
                    ? "Update the service information below."
                    : "Enter the details for your new service."}
                </p>
              </div>

              <button
                type="button"
                className="service-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="service-form-body">
                {error && <div className="service-form-error">{error}</div>}

                <div className="service-form-group">
                  <label htmlFor="serviceName">Service Name *</label>
                  <input
                    id="serviceName"
                    type="text"
                    placeholder="e.g. Website Development"
                    value={formData.name}
                    onChange={(event) =>
                      handleInputChange("name", event.target.value)
                    }
                    maxLength={100}
                    required
                  />
                </div>

                <div className="service-form-group">
                  <label htmlFor="serviceCategory">Category *</label>
                  <select
                    id="serviceCategory"
                    value={formData.category}
                    onChange={(event) =>
                      handleInputChange("category", event.target.value)
                    }
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Consulting">Consulting</option>
                  </select>
                </div>

                <div className="service-form-group">
                  <label htmlFor="serviceDescription">Description *</label>
                  <textarea
                    id="serviceDescription"
                    rows={3}
                    placeholder="Describe what this service includes..."
                    value={formData.description}
                    onChange={(event) =>
                      handleInputChange("description", event.target.value)
                    }
                    maxLength={500}
                    required
                  />
                </div>

                <div className="row g-3">
                  <div className="col-12 col-sm-6">
                    <div className="service-form-group">
                      <label htmlFor="servicePrice">Price (NPR) *</label>
                      <input
                        id="servicePrice"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="15000"
                        value={formData.price}
                        onChange={(event) =>
                          handleInputChange("price", event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="col-12 col-sm-6">
                    <div className="service-form-group">
                      <label htmlFor="serviceDuration">Duration *</label>
                      <input
                        id="serviceDuration"
                        type="text"
                        placeholder="5-7 Days"
                        value={formData.duration}
                        onChange={(event) =>
                          handleInputChange("duration", event.target.value)
                        }
                        maxLength={50}
                        required
                      />
                    </div>
                  </div>
                </div>

                <label className="service-availability-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.isAvailable}
                    onChange={(event) =>
                      handleInputChange("isAvailable", event.target.checked)
                    }
                  />
                  <span>
                    <strong>Service is available</strong>
                    <small>Customers can book this service.</small>
                  </span>
                </label>
              </div>

              <div className="service-modal-actions">
                <button
                  type="button"
                  className="service-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="service-save-btn">
                  {editingService ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageServices;
