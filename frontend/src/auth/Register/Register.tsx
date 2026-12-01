import { ArrowRight, Layers, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const [role, setRole] = useState<"CUSTOMER" | "ADMIN">("CUSTOMER");

  return (
    <main className="register-page">
      <div className="register-glow" aria-hidden="true" />

      <section className="register-card" aria-labelledby="register-heading">
        <div className="register-brand">
          <span className="register-brand-mark" aria-hidden="true">
            <Layers size={20} strokeWidth={2.2} />
          </span>
          <span className="register-brand-name">
            Service Booking & Order Management System
          </span>
        </div>

        <header className="register-header">
          <h1 id="register-heading" className="register-title">
            Create your account
          </h1>
          <p className="register-subtitle">
            Set up your workspace to organize projects and track team tasks.
          </p>
        </header>

        <form className="register-form">
          <fieldset className="register-role-group">
            <legend className="register-role-legend">Create account as</legend>
            <div className="register-role-options">
              {(["CUSTOMER", "ADMIN"] as const).map((option) => (
                <label
                  key={option}
                  className={`register-role-option ${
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

          <div className="register-field">
            <label className="register-label" htmlFor="register-name">
              Full name
            </label>
            <div className="register-input-wrap">
              <User
                size={16}
                className="register-input-icon"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                className="register-input"
                placeholder="Dhiren Bam"
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="register-email">
              Work email
            </label>
            <div className="register-input-wrap">
              <Mail
                size={16}
                className="register-input-icon"
                aria-hidden="true"
              />
              <input
                id="register-email"
                type="email"
                className="register-input"
                placeholder="name@company.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="register-password">
              Password
            </label>
            <div className="register-input-wrap">
              <Lock
                size={16}
                className="register-input-icon"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type="password"
                className="register-input"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <label className="register-terms">
            <input type="checkbox" className="register-checkbox" required />
            <span>
              I agree to the{" "}
              <a href="#terms" className="register-link-inline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#privacy" className="register-link-inline">
                Privacy Policy
              </a>
            </span>
          </label>

          <button type="submit" className="register-submit">
            <span>Create account</span>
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
