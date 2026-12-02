import axios from "axios";
import { useDispatch } from "react-redux";

import { SERVICES_API_END_POINT } from "../apis/apis";
import { removeService, upsertService } from "../redux/servicesSlice";
import { showError, showPromise } from "../utils/toast";

const useServiceActions = () => {
  const dispatch = useDispatch();

  const saveService = async (serviceId, serviceData) => {
    const isEditing = Boolean(serviceId);

    try {
      const request = isEditing
        ? axios.put(`${SERVICES_API_END_POINT}/${serviceId}`, serviceData, {
            withCredentials: true,
          })
        : axios.post(`${SERVICES_API_END_POINT}/create`, serviceData, {
            withCredentials: true,
          });

      const response = await showPromise(request, {
        pending: isEditing ? "Updating service..." : "Creating service...",
        success: isEditing
          ? "Service updated successfully!"
          : "Service created successfully!",
        error: isEditing
          ? "Failed to update service"
          : "Failed to create service",
      });

      const service = response?.data?.service;

      if (!response?.data?.success || !service) {
        showError(response?.data?.message || "Could not save the service.");
        return false;
      }

      dispatch(upsertService(service));
      return true;
    } catch (error) {
      console.error(
        "Save service error:",
        error.response?.data || error,
      );
      return false;
    }
  };

  const updateServiceStatus = async (serviceId, status) => {
    try {
      const response = await showPromise(
        axios.patch(
          `${SERVICES_API_END_POINT}/${serviceId}/status`,
          status,
          { withCredentials: true },
        ),
        {
          pending: "Updating service status...",
          success: "Service status updated.",
          error: "Failed to update service status",
        },
      );

      const service = response?.data?.service;

      if (!response?.data?.success || !service) {
        showError(
          response?.data?.message || "Could not update service status.",
        );
        return false;
      }

      dispatch(upsertService(service));
      return true;
    } catch (error) {
      console.error(
        "Update service status error:",
        error.response?.data || error,
      );
      return false;
    }
  };

  const deleteService = async (serviceId) => {
    try {
      const response = await showPromise(
        axios.delete(`${SERVICES_API_END_POINT}/${serviceId}`, {
          withCredentials: true,
        }),
        {
          pending: "Deleting service...",
          success: "Service deleted successfully!",
          error: "Failed to delete service",
        },
      );

      if (!response?.data?.success) {
        showError(response?.data?.message || "Could not delete the service.");
        return false;
      }

      dispatch(removeService(serviceId));
      return true;
    } catch (error) {
      console.error(
        "Delete service error:",
        error.response?.data || error,
      );
      return false;
    }
  };

  return { saveService, updateServiceStatus, deleteService };
};

export default useServiceActions;
