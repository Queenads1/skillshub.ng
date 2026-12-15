import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// Backend API Base URL for SkillsHub.ng (Port 5000)
// const API_BASE_URL = import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

const API_BASE_URL = "https://skillshub-ng.onrender.com/api";

// 1. Public Portal Login (Students & Instructors Only)
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Login failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("skillshub_token", data.token);
      localStorage.setItem("skillshub_user", JSON.stringify(data.user));
      navigate(`/${data.user.role}-dashboard`);
    } catch (err) {
      setStatusMsg("Cannot reach SkillsHub.ng backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Welcome Back</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>Log in to your private SkillsHub.ng portal</p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@example.com"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Portal Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="student">Student / Learner</option>
              <option value="instructor">Course Instructor</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Signing In..." : "Log In"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Don't have an account? <Link to="/register" style={{ color: "#f97316", fontWeight: 600 }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}

// 2. Public User Registration (Students & Instructors Only — Admin Blocked)
export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, role })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("skillshub_token", data.token);
      localStorage.setItem("skillshub_user", JSON.stringify(data.user));
      navigate(`/${data.user.role}-dashboard`);
    } catch (err) {
      setStatusMsg("Cannot reach SkillsHub.ng backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Create an Account</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>Join SkillsHub.ng as a Learner or Instructor</p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Chidinma Okeke"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@example.com"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>I want to join as</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="student">Student / Learner</option>
              <option value="instructor">Course Instructor</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "#f97316", fontWeight: 600 }}>Log In</Link>
        </p>
      </div>
    </div>
  );
}

// 3. DEDICATED PRIVATE ADMINISTRATOR PORTAL (/admin-login)
export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "admin" })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Invalid administrator credentials.");
        setLoading(false);
        return;
      }

      localStorage.setItem("skillshub_token", data.token);
      localStorage.setItem("skillshub_user", JSON.stringify(data.user));
      navigate("/admin-dashboard");
    } catch (err) {
      setStatusMsg("Cannot reach SkillsHub.ng backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "2px solid #0a2540", boxShadow: "0 16px 32px rgba(10,37,64,0.1)" }}>
        <span className="course-badge">PRIVATE EXECUTIVE PORTAL</span>
        <h2 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Administrator Login</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Authorized SkillsHub.ng administrators only
        </p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skillshub.ng"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Admin Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Verifying..." : "Enter Admin Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}