import { useEffect, useState } from "react";
import "./CreateServiceModal.css";

import useServiceActions from "../hooks/useServiceActions.jsx";

const initialInput = {
  name: "",
  description: "",
  category: "",
  duration: "",
  price: "",
};

const CreateServiceModal = ({ isOpen, service, onClose }) => {
  const { saveService } = useServiceActions();
  const isEditing = Boolean(service);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState(initialInput);

  useEffect(() => {
    if (!isOpen) return;

    setInput(
      service
        ? {
            name: service.name || "",
            description: service.description || "",
            category: service.category || "Uncategorized",
            duration: service.duration || "To be confirmed",
            price: service.price === undefined ? "" : String(service.price),
          }
        : initialInput,
    );
  }, [isOpen, service]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Handle input changes
  const changeHandler = (e) => {
    const { name, value } = e.target;

    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setInput(initialInput);
  };

  // Handle form submission
  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const saved = await saveService(service?._id || service?.id, {
        name: input.name.trim(),
        description: input.description.trim(),
        category: input.category.trim(),
        duration: input.duration.trim(),
        price: Number(input.price),
      });

      if (!saved) return;

      // Reset form and close modal
      resetForm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  // Do not render modal when closed
  if (!isOpen) return null;

  return (
    <div
      className="modal fade show d-block service-create-modal"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          {/* Modal Header */}
          <div className="modal-header">
            <div className="service-modal-heading">
              <h5 className="modal-title" id="service-modal-title">
                {isEditing ? "Edit Service" : "Create New Service"}
              </h5>

              <p>
                {isEditing
                  ? "Update the details for this service."
                  : "Add a new service to your catalog."}
              </p>
            </div>

            <button
              type="button"
              className="service-modal-close"
              onClick={onClose}
              disabled={loading}
              aria-label="Close"
            >
              &times;
            </button>
          </div>

          {/* Modal Form */}
          <form onSubmit={submitHandler}>
            <div className="modal-body">
              <div className="service-form-group">
                <label htmlFor="serviceName">Service Name</label>

                <input
                  type="text"
                  id="serviceName"
                  name="name"
                  value={input.name}
                  onChange={changeHandler}
                  placeholder="Enter service name"
                  required
                />
              </div>

              <div className="service-form-group">
                <label htmlFor="serviceDescription">Description</label>

                <textarea
                  id="serviceDescription"
                  name="description"
                  rows="3"
                  value={input.description}
                  onChange={changeHandler}
                  placeholder="Enter service description"
                  required
                />
              </div>

              <div className="service-form-group">
                <label htmlFor="serviceCategory">Category</label>

                <input
                  type="text"
                  id="serviceCategory"
                  name="category"
                  value={input.category}
                  onChange={changeHandler}
                  placeholder="e.g. Development"
                  required
                />
              </div>

              <div className="service-form-group">
                <label htmlFor="serviceDuration">Estimated Duration</label>

                <input
                  type="text"
                  id="serviceDuration"
                  name="duration"
                  value={input.duration}
                  onChange={changeHandler}
                  placeholder="e.g. 5-7 Days"
                  required
                />
              </div>

              <div className="service-form-group">
                <label htmlFor="servicePrice">Price (NPR)</label>

                <input
                  type="number"
                  id="servicePrice"
                  name="price"
                  min="0"
                  value={input.price}
                  onChange={changeHandler}
                  placeholder="Enter price"
                  required
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="modal-footer">
              <button
                type="button"
                className="service-cancel-btn"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="service-save-btn"
                disabled={loading}
              >
                {loading
                  ? isEditing
                    ? "Saving..."
                    : "Creating..."
                  : isEditing
                    ? "Save Changes"
                    : "Create Service"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateServiceModal;
