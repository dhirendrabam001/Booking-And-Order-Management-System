import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../common/Navbar/Navbar";
import Sidebar from "../common/Sidebar/Sidebar";

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const userRole: "CUSTOMER" | "ADMIN" = location.pathname.startsWith("/admin")
    ? "ADMIN"
    : "CUSTOMER";
  const userName = "Alex Morgan";

  const handleLogout = () => {
    navigate("/dashboard");
  };

  return (
    <div className="app-layout">
      <Sidebar
        userRole={userRole}
        userName={userName}
        onLogout={handleLogout}
      />

      <div className="app-main">
        <Navbar userName={userName} userRole={userRole} />
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
