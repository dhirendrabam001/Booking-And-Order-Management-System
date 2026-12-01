import { Search, Bell, ChevronDown, Menu } from "lucide-react";

import { useLocation } from "react-router-dom";
import "./Navbar.css";

interface NavbarProps {
  userName: string;
  userRole: "CUSTOMER" | "ADMIN";
  onMenuClick?: () => void;
}

const Navbar = ({ userName, userRole, onMenuClick }: NavbarProps) => {
  const location = useLocation();

  const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/services": "Browse Services",
    "/my-bookings": "My Bookings",
    "/settings": "Settings",
    "/admin/dashboard": "Dashboard",
    "/admin/services": "Manage Services",
    "/admin/bookings": "Manage Bookings",
    "/admin/users": "Users",
  };

  const pageTitle = pageTitles[location.pathname] || "ServiceHub";

  return (
    <header className="app-navbar">
      <div className="container-fluid">
        <div className="row align-items-center g-2">
          {/* Left Section */}
          <div className="col">
            <div className="d-flex align-items-center gap-3">
              <button
                className="navbar-menu-btn d-lg-none"
                type="button"
                onClick={onMenuClick}
                data-bs-toggle="offcanvas"
                data-bs-target="#appSidebar"
                aria-controls="appSidebar"
                aria-label="Open sidebar"
              >
                <Menu size={21} />
              </button>

              <div className="navbar-page-info">
                <h5>{pageTitle}</h5>
                <p>Welcome back, {userName}</p>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="col-auto">
            <div className="d-flex align-items-center gap-3">
              {/* Search */}
              <div className="navbar-search d-none d-md-flex">
                <Search size={17} />

                <input
                  type="search"
                  placeholder="Search..."
                  aria-label="Search"
                />

                <span className="search-shortcut">/</span>
              </div>

              {/* Notifications */}
              <button
                type="button"
                className="navbar-icon-btn"
                aria-label="Notifications"
              >
                <Bell size={19} />
                <span className="notification-dot"></span>
              </button>

              {/* User Profile */}
              <div className="navbar-profile">
                <div className="navbar-avatar">
                  {userName.charAt(0).toUpperCase()}
                </div>

                <div className="navbar-user-info d-none d-md-block">
                  <h6>{userName}</h6>
                  <span>
                    {userRole === "ADMIN" ? "Administrator" : "Customer"}
                  </span>
                </div>

                <ChevronDown
                  size={16}
                  className="navbar-chevron d-none d-md-block"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
