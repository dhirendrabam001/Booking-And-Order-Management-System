const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:1000";

export const USER_API_END_POINT = `${BASE_URL}/api/user`;
export const SERVICES_API_END_POINT = `${BASE_URL}/api/services`;
export const BOOKINGS_API_END_POINT = `${BASE_URL}/api/bookings`;
export const DASHBOARD_API_END_POINT = `${BASE_URL}/api/dashboard`;
export const ADMIN_USERS_API_END_POINT = `${USER_API_END_POINT}/admin/all`;
