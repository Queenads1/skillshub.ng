import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// 1. PUBLIC LOGIN (Clean Email + Password only — no Admin exposed publicly!)
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return alert("Please fill in all fields.");

    // Check if the user previously registered as an instructor on this browser; otherwise default to student
    const existingAccounts = JSON.parse(localStorage.getItem("cb_accounts") || "{}");
    const matchedRole = existingAccounts[email.toLowerCase()] || "student";

    const userSession = {
      fullName: email.split("@")[0],
      email,
      role: matchedRole
    };
    localStorage.setItem("skillshub_user", JSON.stringify(userSession));
    navigate(`/${matchedRole}-dashboard`);
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2.25rem", borderRadius: "16px", border: "1px solid #ece4d5", boxShadow: "0 12px 30px rgba(20,13,38,0.06)" }}>
        <h2 style={{ marginBottom: "0.4rem" }}>Welcome Back</h2>
        <p style={{ color: "#575068", marginBottom: "1.5rem" }}>Sign in to continue learning on SkillsHub.ng</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@example.com"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.5rem" }}>
            Log In
          </button>
        </form>

        <p style={{ marginTop: "1.35rem", textAlign: "center", fontSize: "0.9rem" }}>
          New to SkillsHub.ng? <Link to="/register" style={{ color: "#b4831e", fontWeight: 700 }}>Create an Account</Link>
        </p>
      </div>
    </div>
  );
}

// 2. PUBLIC SIGN UP (Student or Instructor Application)
export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const userSession = { fullName, email, role };
    localStorage.setItem("skillshub_user", JSON.stringify(userSession));

    // Remember role per email until MySQL backend connects next week
    const existingAccounts = JSON.parse(localStorage.getItem("cb_accounts") || "{}");
    existingAccounts[email.toLowerCase()] = role;
    localStorage.setItem("cb_accounts", JSON.stringify(existingAccounts));

    alert(`Account created for ${fullName}!`);
    navigate(`/${role}-dashboard`);
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2.25rem", borderRadius: "16px", border: "1px solid #ece4d5", boxShadow: "0 12px 30px rgba(20,13,38,0.06)" }}>
        <h2 style={{ marginBottom: "0.4rem" }}>Create Your Account</h2>
        <p style={{ color: "#575068", marginBottom: "1.5rem" }}>Join SkillsHub.ng as a Learner or Course Instructor</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Chidinma Okeke"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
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
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Account Type</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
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
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d6cec0" }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.5rem" }}>
            Create Account
          </button>
        </form>

        <p style={{ marginTop: "1.35rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "#b4831e", fontWeight: 700 }}>Log In</Link>
        </p>
      </div>
    </div>
  );
}

// 3. SEPARATE PRIVATE ADMIN LOGIN (/admin-login — hidden from regular students!)
export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    const adminSession = {
      fullName: "Coach Queen (Admin)",
      email,
      role: "admin"
    };
    localStorage.setItem("skillshub_user", JSON.stringify(adminSession));
    navigate("/admin-dashboard");
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4.5rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#140d26", color: "#fff", padding: "2.25rem", borderRadius: "16px", border: "1.5px solid #d4af37", boxShadow: "0 18px 40px rgba(0,0,0,0.25)" }}>
        <span className="hero-pill">RESTRICTED ACCESS</span>
        <h2 style={{ marginTop: "0.8rem", marginBottom: "0.4rem" }}>Executive Admin Login</h2>
        <p style={{ color: "#c9c1d6", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
          Authorized platform administrators only.
        </p>

        <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem", color: "#f3d576" }}>Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skillshub.ng"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d4af37" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem", color: "#f3d576" }}>Security Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #d4af37" }}
            />
          </div>

          <button type="submit" className="btn-gold" style={{ padding: "0.85rem", marginTop: "0.5rem" }}>
            Access Admin Control Panel
          </button>
        </form>
      </div>
    </div>
  );
}