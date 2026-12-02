import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { ADMIN_USERS_API_END_POINT } from "../apis/apis";
import { clearAdminUsers, setAdminUsers } from "../redux/usersSlice";
import { showError } from "../utils/toast";

const useAdminUsers = ({
  page = 1,
  limit = 10,
  search = "",
  role = "",
  sort = "newest",
  refreshKey = 0,
}) => {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.adminUsers);
  const pagination = useSelector((state) => state.users.pagination);
  const summary = useSelector((state) => state.users.summary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    const fetchUsers = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(ADMIN_USERS_API_END_POINT, {
          withCredentials: true,
          signal: controller.signal,
          params: { page, limit, search, ...(role ? { role } : {}), sort },
        });

        if (
          !response.data.success ||
          !Array.isArray(response.data.users) ||
          !response.data.pagination ||
          !response.data.summary
        ) {
          throw new Error(response.data.message || "Invalid users response");
        }

        if (isCurrent) {
          dispatch(
            setAdminUsers({
              users: response.data.users,
              pagination: response.data.pagination,
              summary: response.data.summary,
            }),
          );
        }
      } catch (requestError) {
        if (!controller.signal.aborted && isCurrent) {
          const message =
            requestError.response?.data?.message ||
            requestError.message ||
            "Failed to load users.";
          setError(message);
          if ([401, 403].includes(requestError.response?.status)) {
            dispatch(clearAdminUsers());
          }
          showError(message);
          console.error(
            "Fetch admin users error:",
            requestError.response?.data || requestError,
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchUsers();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [dispatch, page, limit, search, role, sort, refreshKey]);

  return { users, pagination, summary, loading, error };
};

export default useAdminUsers;
