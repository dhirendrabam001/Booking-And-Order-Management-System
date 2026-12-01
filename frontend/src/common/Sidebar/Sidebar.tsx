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
import "./Sidebar.css";

interface SidebarProps {
  userRole: "CUSTOMER" | "ADMIN";
  userName: string;
  onLogout: () => void;
}

const Sidebar = ({ userRole, userName, onLogout }: SidebarProps) => {
  const navigate = useNavigate();

  const customerLinks = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Browse Services",
      path: "/services",
      icon: BriefcaseBusiness,
    },
    {
      name: "My Bookings",
      path: "/my-bookings",
      icon: CalendarDays,
    },
  ];

  const adminLinks = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Services",
      path: "/admin/services",
      icon: BriefcaseBusiness,
    },
    {
      name: "Manage Bookings",
      path: "/admin/bookings",
      icon: ClipboardList,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: Users,
    },
  ];

  const navigationLinks = userRole === "ADMIN" ? adminLinks : customerLinks;

  return (
    <>
      {/* Sidebar */}
      <aside
        className="sidebar offcanvas-lg offcanvas-start"
        tabIndex={-1}
        id="appSidebar"
        aria-labelledby="sidebarTitle"
      >
        {/* Sidebar Header */}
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
                    data-bs-dismiss="offcanvas"
                    onClick={(event) => {
                      event.preventDefault();
                      navigate(item.path);
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Settings */}
          <div className="sidebar-section">
            <p className="sidebar-section-title">PREFERENCES</p>

            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              data-bs-dismiss="offcanvas"
              onClick={(event) => {
                event.preventDefault();
                navigate("/settings");
              }}
            >
              <Settings size={19} strokeWidth={1.8} />
              <span>Settings</span>
            </NavLink>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="user-info">
              <h6>{userName}</h6>
              <span>{userRole === "ADMIN" ? "Administrator" : "Customer"}</span>
            </div>
          </div>

          <button type="button" className="sidebar-logout" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
