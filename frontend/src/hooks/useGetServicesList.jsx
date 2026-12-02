import axios from "axios";
import { useEffect, useState } from "react";

import { useDispatch } from "react-redux";
import { setAllServices } from "../redux/servicesSlice";
import { SERVICES_API_END_POINT } from "../apis/apis";

const useGetServicesList = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    const fetchAllServicesList = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axios.get(`${SERVICES_API_END_POINT}/allServices`, {
          withCredentials: true,
          signal: controller.signal,
        });

        if (!res.data.success || !Array.isArray(res.data.services)) {
          throw new Error(res.data.message || "Invalid services response");
        }

        if (isCurrent) dispatch(setAllServices(res.data.services));
      } catch (error) {
        if (!controller.signal.aborted) {
          const message =
            error.response?.data?.message ||
            error.message ||
            "Failed to load services.";
          setError(message);
          console.error("Fetch services error:", error.response?.data || error);
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchAllServicesList();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [dispatch]);

  return { loading, error };
};

export default useGetServicesList;
