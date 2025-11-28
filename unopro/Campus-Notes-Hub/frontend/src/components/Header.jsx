import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaHome, FaFileUpload, FaSearch, FaBars, FaTimes } from "react-icons/fa";
import NotificationBell from "./NotificationBell";
import "./Header.css";

const Header = () => {
  const [q, setQ] = useState("");
  const [college, setCollege] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const name = localStorage.getItem("userName");
    setIsLoggedIn(!!token);
    setUserName(name || "User");
  }, [location]);

  const submit = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (q) query.append("q", q);
    if (college) query.append("college", college);
    nav(`/notes?${query.toString()}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    setIsLoggedIn(false);
    setShowUserMenu(false);
    nav("/");
  };

  const isHomePage = location.pathname === "/";

  return (
    <header className={`eh-header ${!isHomePage ? "compact" : ""}`}>
      <div className="eh-container">
        <div className="eh-top">
          <div className="eh-brand">
            <Link to="/" className="eh-logo">📚 Campus Notes Hub</Link>
          </div>

        {/* Desktop Navigation */}
        <nav className="eh-nav">
          <Link to="/" className="eh-link">
            <FaHome /> Home
          </Link>
          <Link to="/notes" className="eh-link">
            <FaSearch /> Browse Notes
          </Link>
          <Link to="/create-note" className="eh-link">
            <FaFileUpload /> Upload Notes
          </Link>

          <div className="eh-auth">
            {isLoggedIn ? (
              <>
                <NotificationBell />
                <div className="eh-user">
                  <button
                    className="eh-user-btn"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                  >
                    <div className="eh-avatar">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                    <span className="eh-username">{userName}</span>
                  </button>
                  
                  {showUserMenu && (
                    <div className="eh-user-menu">
                      <Link to="/dashboard" className="eh-user-menu-item" onClick={() => setShowUserMenu(false)}>
                        <FaUser /> Dashboard
                      </Link>
                      <button className="eh-user-menu-item" onClick={handleLogout}>
                        <FaSignOutAlt /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/auth" className="eh-btn eh-btn-primary">Login / Register</Link>
            )}
          </div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button className="eh-mobile-toggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
          {showMobileMenu ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {showMobileMenu && (
        <nav className="eh-nav active">
          <Link to="/" className="eh-link" onClick={() => setShowMobileMenu(false)}>
            <FaHome /> Home
          </Link>
          <Link to="/notes" className="eh-link" onClick={() => setShowMobileMenu(false)}>
            <FaSearch /> Browse Notes
          </Link>
          <Link to="/create-note" className="eh-link" onClick={() => setShowMobileMenu(false)}>
            <FaFileUpload /> Upload Notes
          </Link>
          <div className="eh-auth">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className="eh-btn eh-btn-outline" onClick={() => setShowMobileMenu(false)}>
                  <FaUser /> Dashboard
                </Link>
                <button className="eh-btn eh-btn-outline" onClick={() => { handleLogout(); setShowMobileMenu(false); }}>
                  <FaSignOutAlt /> Logout
                </button>
              </>
            ) : (
              <Link to="/auth" className="eh-btn eh-btn-primary" onClick={() => setShowMobileMenu(false)}>
                Login / Register
              </Link>
            )}
          </div>
        </nav>
      )}

      {/* ---------- Hero Section (only on home page) ---------- */}
      {isHomePage && (
        <div className="eh-hero">
          <div>
            <h1>Find Notes From <span className="highlight">Your Own College</span></h1>
            <p className="muted">
              Search semester-wise notes uploaded by your professors and peers. 
              Upload your notes and empower your campus.
            </p>
          </div>

          {/* ---------- Search Bar ---------- */}
          <form className="eh-search" onSubmit={submit}>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="Enter your college name..."
              className="college-input"
            />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by subject, topic, or professor..."
              className="search-input"
            />
            <button type="submit">Search</button>
          </form>
        </div>
      )}
      </div>
    </header>
  );
};

export default Header;