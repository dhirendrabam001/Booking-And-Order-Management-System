import { ArrowRight, Layers, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [role, setRole] = useState<"CUSTOMER" | "ADMIN">("CUSTOMER");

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

        <form className="login-form">
          <fieldset className="login-role-group">
            <legend className="login-role-legend">Sign in as</legend>
            <div className="login-role-options">
              {(["CUSTOMER", "ADMIN"] as const).map((option) => (
                <label
                  key={option}
                  className={`login-role-option ${
                    role === option ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option}
                    checked={role === option}
                    onChange={() => setRole(option)}
                  />
                  <span>{option === "CUSTOMER" ? "Customer" : "Admin"}</span>
                </label>
              ))}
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
                placeholder="name@company.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label className="login-label" htmlFor="login-password">
                Password
              </label>
              <a href="#forgot-password" className="login-link-subtle">
                Forgot password?
              </a>
            </div>
            <div className="login-input-wrap">
              <Lock size={16} className="login-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                className="login-input"
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button type="submit" className="login-submit">
            <span>Sign in</span>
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
