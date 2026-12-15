import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// Backend API Base URL for SkillsHub.ng
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

// Reusable password input with show/hide eye toggle button
function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  required = true,
  minLength,
  dark = false
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        style={{
          display: "block",
          fontWeight: 600,
          marginBottom: "0.35rem",
          color: dark ? "#e2e8f0" : "#0f172a"
        }}
      >
        {label}
      </label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <input
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "0.72rem 2.75rem 0.72rem 0.85rem",
            borderRadius: "8px",
            border: dark ? "1px solid #334155" : "1px solid #cbd5e1",
            background: dark ? "#1e293b" : "#ffffff",
            color: dark ? "#ffffff" : "#0f172a"
          }}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: "0.65rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1.05rem",
            padding: "0.2rem",
            lineHeight: 1
          }}
        >
          {visible ? "🙈" : "👁️"}
        </button>
      </div>
    </div>
  );
}

// Modal allowing users or admins to request a reset code and set a new password
function ForgotResetPasswordModal({ initialEmail = "", onClose }) {
  const [step, setStep] = useState("request"); // "request" | "reset"
  const [email, setEmail] = useState(initialEmail);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Request reset token from backend
  const handleRequestCode = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Could not find account with that email.");
      } else {
        setResetCode(data.resetToken || "");
        setStatusMsg(`${data.message} Reset Code: ${data.resetToken}`);
        setStep("reset");
      }
    } catch {
      setErrorMsg("Unable to reach SkillsHub.ng server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Submit reset code and new password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetToken: resetCode, newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Password reset failed.");
      } else {
        setStatusMsg(data.message || "Password reset successful! You can now sign in.");
      }
    } catch {
      setErrorMsg("Unable to reach SkillsHub.ng server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10, 37, 64, 0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem"
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "1.75rem",
          width: "100%",
          maxWidth: "430px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.75rem"
          }}
        >
          <h3 style={{ color: "#0a2540", margin: 0 }}>
            {step === "request" ? "Forgot Password" : "Reset Your Password"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: "none",
              border: "none",
              fontSize: "1.2rem",
              cursor: "pointer",
              fontWeight: 700,
              color: "#334155"
            }}
          >
            ✕
          </button>
        </div>

        {errorMsg && (
          <div
            style={{
              background: "#fef2f2",
              color: "#b91c1c",
              padding: "0.65rem 0.85rem",
              borderRadius: "8px",
              marginBottom: "0.9rem",
              fontSize: "0.86rem",
              fontWeight: 600
            }}
          >
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div
            style={{
              background: "#dcfce7",
              color: "#166534",
              padding: "0.65rem 0.85rem",
              borderRadius: "8px",
              marginBottom: "0.9rem",
              fontSize: "0.86rem",
              fontWeight: 600
            }}
          >
            {statusMsg}
          </div>
        )}

        {step === "request" ? (
          <form onSubmit={handleRequestCode} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>
                Account Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "0.72rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1"
                }}
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary" style={{ padding: "0.75rem" }}>
              {submitting ? "Generating Reset Code..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>
                Reset Code *
              </label>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="Enter 6-character code"
                style={{
                  width: "100%",
                  padding: "0.72rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1"
                }}
              />
            </div>

            <PasswordInput
              label="New Password *"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
            />

            <button type="submit" disabled={submitting} className="btn-primary" style={{ padding: "0.75rem" }}>
              {submitting ? "Updating Password..." : "Save New Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// 1. Public Portal Login (Students & Instructors)
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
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
    } catch {
      setStatusMsg("Cannot reach SkillsHub.ng backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Welcome Back</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Log in to your private SkillsHub.ng portal
        </p>

        {statusMsg && (
          <p
            style={{
              color: "#dc2626",
              background: "#fef2f2",
              padding: "0.65rem",
              borderRadius: "8px",
              marginBottom: "1rem",
              fontSize: "0.9rem"
            }}
          >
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

          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              style={{
                background: "none",
                border: "none",
                color: "#0a2540",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
                textDecoration: "underline",
                padding: 0
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.35rem" }}>
            {loading ? "Signing In..." : "Log In"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Don&apos;t have an account?{" "}
          <Link to="/register" style={{ color: "#f97316", fontWeight: 600 }}>
            Sign Up
          </Link>
        </p>
      </div>

      {showForgotModal && (
        <ForgotResetPasswordModal initialEmail={email} onClose={() => setShowForgotModal(false)} />
      )}
    </div>
  );
}

// 2. Public User Registration (Students & Instructors Only)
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
    } catch {
      setStatusMsg("Cannot reach SkillsHub.ng backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Create an Account</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Join SkillsHub.ng as a Learner or Instructor
        </p>

        {statusMsg && (
          <p
            style={{
              color: "#dc2626",
              background: "#fef2f2",
              padding: "0.65rem",
              borderRadius: "8px",
              marginBottom: "1rem",
              fontSize: "0.9rem"
            }}
          >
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
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>
              I want to join as
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="student">Student / Learner</option>
              <option value="instructor">Course Instructor</option>
            </select>
          </div>

          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
          />

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "#f97316", fontWeight: 600 }}>
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}

// 3. Dedicated Private Administrator Portal (/admin-login)
export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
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
    } catch {
      setStatusMsg("Cannot reach SkillsHub.ng backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div
        style={{
          background: "#fff",
          padding: "2rem",
          borderRadius: "12px",
          border: "2px solid #0a2540",
          boxShadow: "0 16px 32px rgba(10,37,64,0.1)"
        }}
      >
        <span className="course-badge">PRIVATE EXECUTIVE PORTAL</span>
        <h2 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Administrator Login</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Authorized SkillsHub.ng administrators only
        </p>

        {statusMsg && (
          <p
            style={{
              color: "#dc2626",
              background: "#fef2f2",
              padding: "0.65rem",
              borderRadius: "8px",
              marginBottom: "1rem",
              fontSize: "0.9rem"
            }}
          >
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

          <PasswordInput
            label="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              style={{
                background: "none",
                border: "none",
                color: "#0a2540",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
                textDecoration: "underline",
                padding: 0
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.35rem" }}>
            {loading ? "Verifying..." : "Enter Admin Portal"}
          </button>
        </form>
      </div>

      {showForgotModal && (
        <ForgotResetPasswordModal initialEmail={email} onClose={() => setShowForgotModal(false)} />
      )}
    </div>
  );
}