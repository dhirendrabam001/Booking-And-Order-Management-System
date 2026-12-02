import { ArrowRight, Check, Layers, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";
import { showPromise } from "../../utils/toast";
import { USER_API_END_POINT } from "../../apis/apis.js";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice.js";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState({
    email: "",
    password: "",
    role: "customer",
  });

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const request = axios.post(`${USER_API_END_POINT}/login`, input, {
        withCredentials: true,
      });

      const response = await showPromise(request, {
        pending: "Signing in...",
        success: "Signed in successfully!",
        error: "Invalid credentials or failed to sign in 😢",
      });

      // Debug API response
      console.log("FULL RESPONSE:", response);
      console.log("RESPONSE DATA:", response?.data);
      console.log("USER DATA:", response?.data?.user);

      const userData = response?.data?.user;

      if (!userData) {
        console.log("User data not found in API response");
        return;
      }

      // Store user in Redux
      dispatch(setUser(userData));

      console.log("Logged-in user:", userData);
      console.log("User role:", userData.role);

      // Redirect based on role
      if (userData.role === "admin") {
        navigate("/admin/dashboard");
      } else if (userData.role === "customer") {
        navigate("/dashboard");
      } else {
        console.log("Invalid user role:", userData.role);
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-glow" aria-hidden="true" />

      <section className="login-card" aria-labelledby="login-heading">
        <div className="login-brand">
          <span className="login-brand-mark" aria-hidden="true">
            <Layers size={20} strokeWidth={2.2} />
          </span>
          <span className="login-brand-name">
            Service Booking & Order Management System
          </span>
        </div>

        <header className="login-header">
          <h1 id="login-heading" className="login-title">
            Welcome back
          </h1>
          <p className="login-subtitle">
            Sign in to access your projects, boards, and team tasks.
          </p>
        </header>

        <form className="login-form" onSubmit={submitHandler}>
          <fieldset className="login-role-group">
            <legend className="login-role-legend">Sign in as</legend>
            <div className="login-role-options">
              {["customer", "admin"].map((option) => {
                const isSelected = input.role === option;
                return (
                  <label
                    key={option}
                    className={`login-role-option ${
                      isSelected ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={option}
                      checked={isSelected}
                      onChange={changeHandler}
                    />
                    <span className="login-role-check" aria-hidden="true">
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span>{option === "customer" ? "Customer" : "Admin"}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="login-field">
            <label className="login-label" htmlFor="login-email">
              Work email
            </label>
            <div className="login-input-wrap">
              <Mail size={16} className="login-input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                className="login-input"
                name="email"
                value={input.email}
                placeholder="name@company.com"
                autoComplete="email"
                required
                onChange={changeHandler}
              />
            </div>
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label className="login-label" htmlFor="login-password">
                Password
              </label>
              <Link to="/forgot-password" className="login-link-subtle">
                Forgot password?
              </Link>
            </div>
            <div className="login-input-wrap">
              <Lock size={16} className="login-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                className="login-input"
                name="password"
                value={input.password}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                onChange={changeHandler}
              />
            </div>
          </div>

          <button type="submit" className="login-submit" disabled={loading}>
            <span>{loading ? "Signing in..." : "Sign in"}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        <footer className="login-footer">
          <span>New to the workspace?</span>
          <Link to="/register" className="login-link-accent">
            Create an account
          </Link>
        </footer>
      </section>
    </main>
  );
};

export default Login;
