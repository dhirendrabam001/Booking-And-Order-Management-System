import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar/Navbar";
import Sidebar from "../common/Sidebar/Sidebar";

const AppLayout = () => {
  const user = useSelector((state) => state.auth.user);
  const userRole = user?.role === "admin" ? "ADMIN" : "CUSTOMER";
  const userName = user?.name || user?.email || "User";

  return (
    <div className="app-layout">
      <Sidebar userRole={userRole} userName={userName} />

      <div className="app-main">
        <Navbar userName={userName} userRole={userRole} />
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
