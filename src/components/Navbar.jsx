import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "null");

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("skillshub_user");
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <div className="navbar-top">
          <Link to="/" className="brand" onClick={closeMenu}>
            SkillsHub<span className="brand-dot">.ng</span>
          </Link>

          <button
            type="button"
            className="hamburger-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/about" onClick={closeMenu}>
            About
          </Link>
          <Link to="/courses" onClick={closeMenu}>
            Courses
          </Link>
          <Link to="/contact" onClick={closeMenu}>
            Support
          </Link>

          {savedUser ? (
            <>
              <Link to={`/${savedUser.role}-dashboard`} onClick={closeMenu}>
                {savedUser.role === "admin"
                  ? "Admin Portal"
                  : savedUser.role === "instructor"
                  ? "Instructor Studio"
                  : "My Learning"}
              </Link>
              <button onClick={handleLogout} className="btn-outline">
                Log Out ({savedUser.fullName.split(" ")[0]})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline" onClick={closeMenu}>
                Log In
              </Link>
              <Link to="/register" className="btn-primary" onClick={closeMenu}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}