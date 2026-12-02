import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  Users,
  Settings,
  LogOut,
  X,
  Layers,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { Offcanvas } from "bootstrap";
import axiosInstance from "../../apis/axiosInstance.js";
import "./Sidebar.css";
import { showPromise } from "../../utils/toast";
import { USER_API_END_POINT } from "../../apis/apis.js";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/authSlice.js";
const Sidebar = ({ userRole, userName }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const customerLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Browse Services", path: "/services", icon: BriefcaseBusiness },
    { name: "My Bookings", path: "/my-bookings", icon: CalendarDays },
  ];

  const adminLinks = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    {
      name: "Manage Services",
      path: "/admin/services",
      icon: BriefcaseBusiness,
    },
    { name: "Manage Bookings", path: "/admin/bookings", icon: ClipboardList },
    { name: "Users", path: "/admin/users", icon: Users },
  ];

  const isAdmin = userRole?.toLowerCase() === "admin";
  const navigationLinks = isAdmin ? adminLinks : customerLinks;

  const closeSidebarOnMobile = () => {
    if (window.matchMedia("(max-width: 991.98px)").matches) {
      const sidebar = document.getElementById("appSidebar");
      if (sidebar) {
        Offcanvas.getOrCreateInstance(sidebar).hide();
      }
    }
  };

  const handleLogout = async () => {
    try {
      const request = axiosInstance.get(`${USER_API_END_POINT}/logout`);

      await showPromise(request, {
        pending: "Logging out...",
        success: "Logout successful!",
        error: "Failed to logout",
      });

      // Clear token from localStorage (used for cross-domain auth)
      localStorage.removeItem("token");
      dispatch(logout());

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside
      className="sidebar offcanvas-lg offcanvas-start"
      tabIndex={-1}
      id="appSidebar"
      aria-labelledby="sidebarTitle"
    >
      {/* Header */}
      <div className="sidebar-header d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <div className="sidebar-logo">
            <Layers size={22} />
          </div>

          <div>
            <h5 className="sidebar-brand mb-0" id="sidebarTitle">
              ServiceHub
            </h5>
            <span className="sidebar-subtitle">Booking Management</span>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-close d-lg-none"
          data-bs-dismiss="offcanvas"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <div className="sidebar-content">
        <div className="sidebar-section">
          <p className="sidebar-section-title">MAIN MENU</p>

          <nav className="sidebar-nav">
            {navigationLinks.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={
                    item.path === "/dashboard" ||
                    item.path === "/admin/dashboard"
                  }
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                  onClick={closeSidebarOnMobile}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{userName?.charAt(0).toUpperCase()}</div>

          <div className="user-info">
            <h6>{userName}</h6>
            <span>{isAdmin ? "Administrator" : "Customer"}</span>
          </div>
        </div>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
