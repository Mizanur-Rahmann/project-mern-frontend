import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "./LoginPage.css";

const LoginPage: React.FC = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) navigate(result.role === "admin" ? "/admin" : "/");
  };

  return (
    <div className="login-light">
      {/* Small HatBazar brand */}
      <div className="login-brand">
        <Link to="/" className="login-brand-link">
          <span className="brand-emoji">🎪</span>
          <span className="brand-name">HatBazar</span>
        </Link>
      </div>

      <div className="login-card-small">
        <h2>Sign In</h2>
        <p className="login-card-sub">Welcome back</p>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <FiMail className="login-field-icon" />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="login-field">
            <FiLock className="login-field-icon" />
            <input
              type={showPass ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              className="login-pass-toggle"
              onClick={() => setShowPass(!showPass)}
            >
              {showPass ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>

          <div className="login-forgot-row">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button className="login-submit-btn" type="submit" disabled={loading}>
            {loading ? (
              "Signing in…"
            ) : (
              <>
                Sign In <FiArrowRight />
              </>
            )}
          </button>
        </form>

        <p className="login-switch">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
