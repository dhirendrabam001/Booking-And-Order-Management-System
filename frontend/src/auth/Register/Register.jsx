import { ArrowRight, Layers, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Register.css";
import { showPromise } from "../../utils/toast";
import { USER_API_END_POINT } from "../../apis/apis.Js";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState({
    name: "",
    email: "",
    password: "",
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
      const request = axios.post(`${USER_API_END_POINT}/register`, input, {
        withCredentials: true,
      });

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

        <form className="register-form" onSubmit={submitHandler}>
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
                name="name"
                value={input.name}
                placeholder="Dhiren Bam"
                autoComplete="name"
                required
                onChange={changeHandler}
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
                name="email"
                value={input.email}
                placeholder="name@company.com"
                autoComplete="email"
                required
                onChange={changeHandler}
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
