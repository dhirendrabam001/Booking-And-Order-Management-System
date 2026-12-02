import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const getDashboardPath = (role) =>
  role === "admin" ? "/admin/dashboard" : "/dashboard";

const AuthStatus = ({ status, error }) => (
  <main
    className="auth-route-state"
    role={status === "checking" ? "status" : "alert"}
    aria-live="polite"
  >
    <p>
      {status === "checking"
        ? "Checking your session..."
        : error || "Unable to verify your session."}
    </p>
    {status === "error" && (
      <button type="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    )}
  </main>
);

export const ProtectedRoute = ({ allowedRoles }) => {
  const { status, user, error } = useSelector((state) => state.auth);

  if (status === "checking" || status === "error") {
    return <AuthStatus status={status} error={error} />;
  }

  if (status !== "authenticated" || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <Outlet />;
};

export const PublicRoute = () => {
  const { status, user, error } = useSelector((state) => state.auth);

  if (status === "checking" || status === "error") {
    return <AuthStatus status={status} error={error} />;
  }

  if (status === "authenticated" && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <Outlet />;
};
