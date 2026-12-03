import { useDispatch } from "react-redux";

import { SERVICES_API_END_POINT } from "../apis/apis";
import { removeService, upsertService } from "../redux/servicesSlice";
import { showError, showPromise } from "../utils/toast";
import axiosInstance from "../apis/axiosInstance";

const useServiceActions = () => {
  const dispatch = useDispatch();

  const saveService = async (serviceId, serviceData) => {
    const isEditing = Boolean(serviceId);

    try {
      const request = isEditing
        ? axiosInstance.put(`${SERVICES_API_END_POINT}/${serviceId}`, serviceData)
        : axiosInstance.post(`${SERVICES_API_END_POINT}/create`, serviceData);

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
        axiosInstance.patch(
          `${SERVICES_API_END_POINT}/${serviceId}/status`,
          status,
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
        axiosInstance.delete(`${SERVICES_API_END_POINT}/${serviceId}`),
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
