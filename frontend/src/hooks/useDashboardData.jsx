import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { DASHBOARD_API_END_POINT } from "../apis/apis";
import { setDashboardData } from "../redux/dashboardSlice";
import { showError } from "../utils/toast";

const useDashboardData = (scope) => {
  const dispatch = useDispatch();
  const dashboard = useSelector((state) => state.dashboard[scope]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `${DASHBOARD_API_END_POINT}/${scope}`,
          {
            withCredentials: true,
            signal: controller.signal,
          },
        );

        if (!response.data.success || !response.data.dashboard) {
          throw new Error(
            response.data.message || "Invalid dashboard response",
          );
        }

        if (isCurrent) {
          dispatch(
            setDashboardData({
              scope,
              dashboard: response.data.dashboard,
            }),
          );
        }
      } catch (requestError) {
        if (!controller.signal.aborted && isCurrent) {
          const message =
            requestError.response?.data?.message ||
            requestError.message ||
            "Failed to load dashboard.";
          setError(message);
          showError(message);
          console.error(
            "Fetch dashboard error:",
            requestError.response?.data || requestError,
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [dispatch, scope]);

  return { dashboard, loading, error };
};

export default useDashboardData;
