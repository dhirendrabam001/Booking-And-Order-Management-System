import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import useAdminUsers from "../../../hooks/useAdminUsers.jsx";
import "./Users.css";

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getInitials = (name) =>
  String(name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

const Users = () => {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const limit = 10;

  const { users, pagination, summary, loading, error } = useAdminUsers({
    page,
    limit,
    search,
    role,
    sort,
    refreshKey,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const totalPages = Math.max(1, pagination?.totalPages || 1);
  const currentPage = Math.min(page, totalPages);
  const total = pagination?.total || 0;
  const firstUser = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastUser = Math.min(currentPage * limit, total);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setRole("");
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="admin-users-page">
      <header className="admin-users-heading">
        <div>
          <div className="admin-users-eyebrow">ADMINISTRATION</div>
          <h1>Users</h1>
          <p>List Users (Admin Only)</p>
        </div>
        <button
          type="button"
          className="users-refresh-button"
          onClick={() => setRefreshKey((key) => key + 1)}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "is-spinning" : ""} />
          Refresh
        </button>
      </header>

      <section className="users-stat-grid" aria-label="User account totals">
        <article className="users-stat-card">
          <span className="users-stat-icon all-users">
            <UsersRound size={20} />
          </span>
          <div>
            <p>Total Users</p>
            <strong>{summary.totalUsers.toLocaleString("en-IN")}</strong>
          </div>
        </article>
        <article className="users-stat-card">
          <span className="users-stat-icon customer-users">
            <UserRound size={20} />
          </span>
          <div>
            <p>Customers</p>
            <strong>{summary.customers.toLocaleString("en-IN")}</strong>
          </div>
        </article>
        <article className="users-stat-card">
          <span className="users-stat-icon admin-users">
            <ShieldCheck size={20} />
          </span>
          <div>
            <p>Administrators</p>
            <strong>{summary.administrators.toLocaleString("en-IN")}</strong>
          </div>
        </article>
      </section>

      <section className="users-panel" aria-labelledby="users-list-heading">
        <div className="users-panel-heading">
          <div>
            <h2 id="users-list-heading">All Users</h2>
            <p>Search accounts and review their access roles.</p>
          </div>
          <span className="users-total-chip">
            {total.toLocaleString("en-IN")} {total === 1 ? "user" : "users"}
          </span>
        </div>

        <div className="users-toolbar">
          <label className="users-search" htmlFor="users-search-input">
            <Search size={17} aria-hidden="true" />
            <input
              id="users-search-input"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name or email"
              maxLength={100}
            />
          </label>

          <label className="users-select-label">
            <span className="visually-hidden">Filter by user role</span>
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All roles</option>
              <option value="customer">Customers</option>
              <option value="admin">Administrators</option>
            </select>
          </label>

          <label className="users-select-label">
            <span className="visually-hidden">Sort users</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </label>

          {(searchInput || role || sort !== "newest") && (
            <button
              type="button"
              className="users-clear-button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="users-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        )}

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Email address</th>
                <th scope="col">Role</th>
                <th scope="col">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="users-identity">
                      <span className="users-avatar" aria-hidden="true">
                        {getInitials(user.name)}
                      </span>
                      <strong>{user.name}</strong>
                    </div>
                  </td>
                  <td className="users-email">{user.email}</td>
                  <td>
                    <span
                      className={`users-role-badge ${
                        user.role === "admin" ? "administrator" : "customer"
                      }`}
                    >
                      {user.role === "admin" ? (
                        <ShieldCheck size={14} />
                      ) : (
                        <UserRound size={14} />
                      )}
                      {user.role === "admin" ? "Administrator" : "Customer"}
                    </span>
                  </td>
                  <td className="users-date">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <div className="users-empty-state" role={loading ? "status" : undefined}>
                      {loading ? (
                        <p>Loading users…</p>
                      ) : (
                        <>
                          <UsersRound size={30} />
                          <strong>
                            {error
                              ? "Users could not be loaded"
                              : "No users found"}
                          </strong>
                          <p>
                            {error
                              ? "Check your connection or try again."
                              : "Try adjusting your search or role filter."}
                          </p>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="users-list-footer">
          <span>
            Showing {firstUser}–{lastUser} of {total} users
          </span>
          <nav className="users-pagination" aria-label="User list pages">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages || loading}
              aria-label="Next page"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </nav>
        </div>
      </section>
    </main>
  );
};

export default Users;
