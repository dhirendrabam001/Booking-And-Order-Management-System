import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { USER_API_END_POINT } from "../apis/apis";
import { logout, setAuthError, setUser } from "../redux/authSlice";
import axiosInstance from "../apis/axiosInstance";

const useAuthCheck = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const controller = new AbortController();

    // If there's no token at all, skip the network call immediately
    const token = localStorage.getItem("token");
    if (!token) {
      dispatch(logout());
      return;
    }

    const checkAuth = async () => {
      try {
        const response = await axiosInstance.get(`${USER_API_END_POINT}/me`, {
          signal: controller.signal,
        });

        if (
          !response.data?.success ||
          !response.data?.user ||
          !["customer", "admin"].includes(response.data.user.role)
        ) {
          throw new Error("The server returned an invalid session.");
        }

        dispatch(setUser(response.data.user));
      } catch (error) {
        if (controller.signal.aborted) return;

        if ([401, 403, 404].includes(error.response?.status)) {
          localStorage.removeItem("token");
          dispatch(logout());
          return;
        }

        console.error(
          "Authentication check failed:",
          error.response?.data || error,
        );
        dispatch(
          setAuthError(
            "Unable to verify your session. Check your connection and try again.",
          ),
        );
      }
    };

    checkAuth();

    return () => controller.abort();
  }, [dispatch]);
};

export default useAuthCheck;
