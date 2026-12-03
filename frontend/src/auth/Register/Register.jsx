import { ArrowRight, Layers, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";
import { showPromise } from "../../utils/toast";
import { USER_API_END_POINT } from "../../apis/apis.js";
import axiosInstance from "../../apis/axiosInstance.js";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleSelect = (role) => {
    setInput((prev) => ({ ...prev, role }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      const request = axiosInstance.post(
        `${USER_API_END_POINT}/register`,
        { name: input.name, email: input.email, password: input.password, role: input.role },
      );

      await showPromise(request, {
        pending: "Creating account...",
        success: "Account Created Successfully!",
        error: "Failed to create account 😢",
      });

      navigate("/login");
    } catch (error) {
      console.error("Registration failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-glow" aria-hidden="true" />

      <section className="register-card" aria-labelledby="register-heading">
        <div className="register-brand">
          <span className="register-brand-mark" aria-hidden="true">
            <Layers size={20} strokeWidth={2.2} />
          </span>
          <span className="register-brand-name">
            Service Booking &amp; Order Management System
          </span>
        </div>

        <header className="register-header">
          <h1 id="register-heading" className="register-title">
            Create your account
          </h1>
          <p className="register-subtitle">
            Join as a customer or sign up as an administrator.
          </p>
        </header>

        <form className="register-form" onSubmit={submitHandler}>
          {/* Role selector */}
          <fieldset className="register-role-group">
            <legend className="register-role-legend">Create account as</legend>
            <div className="register-role-options">
              {[
                { value: "customer", label: "Customer" },
                { value: "admin", label: "Admin" },
              ].map(({ value, label }) => {
                const isSelected = input.role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    className={`register-role-option${isSelected ? " selected" : ""}`}
                    onClick={() => handleRoleSelect(value)}
                    aria-pressed={isSelected}
                  >
                    <span className="register-role-checkbox" aria-hidden="true">
                      {isSelected && (
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 10 10"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M1.5 5L4 7.5L8.5 2.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Full name */}
          <div className="register-field">
            <label className="register-label" htmlFor="register-name">
              Full name
            </label>
            <div className="register-input-wrap">
              <User size={16} className="register-input-icon" aria-hidden="true" />
              <input
                id="register-name"
                type="text"
                className="register-input"
                name="name"
                value={input.name}
                placeholder="Dhiren Bam"
                autoComplete="name"
                required
                onChange={changeHandler}
              />
            </div>
          </div>

          {/* Email */}
          <div className="register-field">
            <label className="register-label" htmlFor="register-email">
              Work email
            </label>
            <div className="register-input-wrap">
              <Mail size={16} className="register-input-icon" aria-hidden="true" />
              <input
                id="register-email"
                type="email"
                className="register-input"
                name="email"
                value={input.email}
                placeholder="name@company.com"
                autoComplete="email"
                required
                onChange={changeHandler}
              />
            </div>
          </div>

          {/* Password */}
          <div className="register-field">
            <label className="register-label" htmlFor="register-password">
              Password
            </label>
            <div className="register-input-wrap">
              <Lock size={16} className="register-input-icon" aria-hidden="true" />
              <input
                id="register-password"
                type="password"
                className="register-input"
                name="password"
                value={input.password}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
                onChange={changeHandler}
              />
            </div>
          </div>

          <button type="submit" className="register-submit" disabled={loading}>
            <span>{loading ? "Creating account..." : "Create account"}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        <footer className="register-footer">
          <span>Already have an account?</span>
          <Link to="/login" className="register-link-accent">
            Sign in
          </Link>
        </footer>
      </section>
    </main>
  );
};

export default Register;
