import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaUniversity, FaBook } from "react-icons/fa";
import { showToast } from "../components/Toast";
import "./Auth.css";

const Auth = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    department: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const route = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister
        ? formData
        : { email: formData.email, password: formData.password };

      const res = await fetch((process.env.REACT_APP_API_URL || "http://localhost:5000/api") + route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      
      if (!res.ok) {
        throw new Error(json.error || json.message || "Authentication failed");
      }

      // Store token and user info
      localStorage.setItem("token", json.token);
      if (json.user) {
        localStorage.setItem("userId", json.user._id);
        localStorage.setItem("userName", json.user.name);
      }

      // Show success toast
      showToast(
        isRegister ? "Account created successfully!" : "Welcome back!",
        "success"
      );

      // Navigate to dashboard
      setTimeout(() => {
        nav("/dashboard");
      }, 500);
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>📚 Campus Notes Hub</h1>
            <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>
            <p>{isRegister ? "Join the community and start sharing notes" : "Login to access your notes"}</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <div className="form-group">
                <label htmlFor="name">
                  <FaUser /> Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">
                <FaEnvelope /> Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <FaLock /> Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                minLength={6}
              />
            </div>

            {isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="college">
                    <FaUniversity /> College/University (Optional)
                  </label>
                  <input
                    id="college"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Enter your college name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="department">
                    <FaBook /> Department (Optional)
                  </label>
                  <input
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </>
            )}

            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
            </button>
          </form>

          <div className="auth-footer">
            <button className="auth-toggle-btn" onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}>
              {isRegister ? "Already have an account? Login" : "New here? Create an account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;