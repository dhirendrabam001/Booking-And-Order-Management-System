import axios from "axios";
import { useEffect, useState } from "react";

import { SERVICES_API_END_POINT } from "../apis/apis";

const useGetServiceDetails = (serviceId) => {
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(Boolean(serviceId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!serviceId) {
      setService(null);
      setLoading(false);
      setError("Service ID is missing.");
      return undefined;
    }

    const controller = new AbortController();
    let isCurrent = true;

    const fetchService = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `${SERVICES_API_END_POINT}/${serviceId}`,
          {
            withCredentials: true,
            signal: controller.signal,
          },
        );

        if (!response.data.success || !response.data.service) {
          throw new Error(response.data.message || "Invalid service response");
        }

        if (isCurrent) setService(response.data.service);
      } catch (error) {
        if (!controller.signal.aborted) {
          setService(null);
          setError(
            error.response?.data?.message ||
              error.message ||
              "Failed to load service.",
          );
          console.error(
            "Fetch service details error:",
            error.response?.data || error,
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchService();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [serviceId]);

  return { service, loading, error };
};

export default useGetServiceDetails;
