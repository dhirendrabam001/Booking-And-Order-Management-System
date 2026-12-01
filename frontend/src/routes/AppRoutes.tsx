import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../layout/AppLayout";
import Dashboard from "../pages/Customer/Dashboard/Dashboard";
import Services from "../pages/Customer/Services/Services";
import ServiceDetails from "../pages/Customer/ServicesDetails/ServicesDetails";
import CreateBooking from "../pages/Customer/CreateBooking/CreateBooking";
import MyBookings from "../pages/Customer/MyBookings/MyBookings";
import AdminDashboard from "../pages/Admin/AdminDashboard/AdminDashboard";
import ManageServices from "../pages/Admin/ManageServices/ManageServices";
import ManageBookings from "../pages/Admin/ManageBookings/ManageBookings";
import Login from "../auth/Login/Login";
import Register from "../auth/Register/Register";

interface PageProps {
  title: string;
  description: string;
}

const Page = ({ title, description }: PageProps) => (
  <main className="app-content">
    <div className="page-heading">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  </main>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/services" element={<Services />} />
      <Route path="/services/:id" element={<ServiceDetails />} />
      <Route path="/bookings/create/:serviceId" element={<CreateBooking />} />
      <Route path="/my-bookings" element={<MyBookings />} />

      {/* admin rotues */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/services" element={<ManageServices />} />
      <Route path="/admin/bookings" element={<ManageBookings />} />
      <Route
        path="/admin/users"
        element={
          <Page
            title="Users"
            description="Manage customer accounts and permissions."
          />
        }
      />
      <Route
        path="/settings"
        element={
          <Page
            title="Settings"
            description="Manage your account and application preferences."
          />
        }
      />
    </Route>
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default AppRoutes;
