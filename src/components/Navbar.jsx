import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "null");

  const closeMenu = () => setMenuOpen(false);
  const isActive = (path) => (path === "/" ? location.pathname === "/" : location.pathname.startsWith(path));

  const handleLogout = () => {
    localStorage.removeItem("skillshub_user");
    localStorage.removeItem("skillshub_token");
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
          <Link to="/" className={isActive("/") ? "active" : ""} onClick={closeMenu}>Home</Link>
          <Link to="/about" className={isActive("/about") ? "active" : ""} onClick={closeMenu}>About</Link>
          <Link to="/courses" className={isActive("/courses") ? "active" : ""} onClick={closeMenu}>Courses</Link>
          <Link to="/contact" className={isActive("/contact") ? "active" : ""} onClick={closeMenu}>Support</Link>

          {savedUser ? (
            <>
              <Link to={`/${savedUser.role}-dashboard`} onClick={closeMenu}>
                {savedUser.role === "admin"
                  ? "Admin Portal"
                  : savedUser.role === "instructor"
                  ? "Instructor Studio"
                  : "My Learning"}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-outline">
                Log Out ({savedUser.fullName?.split(" ")[0] || "Account"})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline" onClick={closeMenu}>Log In</Link>
              <Link to="/register" className="btn-primary" onClick={closeMenu}>Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
