import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// Password Validation Helper
function validatePassword(pwd) {
  return {
    minLength: pwd.length >= 8,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[!@#$%^&*(),.?":{}|<>_\-+=\\[\]/~`]/.test(pwd)
  };
}

// Reusable Password Input with Eye Toggle
function PasswordField({ label, value, onChange, placeholder = "••••••••", rightElement = null }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
        <label style={{ fontWeight: 600 }}>{label}</label>
        {rightElement}
      </div>
      <div style={{ position: "relative" }}>
        <input
          type={visible ? "text" : "password"}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "0.78rem 2.75rem 0.78rem 0.78rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1"
          }}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: "0.75rem",
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1.1rem",
            color: "#475569"
          }}
        >
          {visible ? "🙈" : "👁️"}
        </button>
      </div>
    </div>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return alert("Please fill in all fields.");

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

  const handleResetSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSent(true);
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2.25rem", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 12px 30px rgba(10,37,64,0.06)" }}>
        {forgotMode ? (
          <>
            <h2 style={{ marginBottom: "0.4rem" }}>Reset Your Password</h2>
            <p style={{ color: "#475569", marginBottom: "1.5rem", fontSize: "0.92rem" }}>
              Enter your SkillsHub.ng email address and we will send you a password recovery link.
            </p>

            {resetSent ? (
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "1.25rem", borderRadius: "10px", textAlign: "center" }}>
                <h3 style={{ color: "#0a2540", fontSize: "1.05rem", marginBottom: "0.35rem" }}>Recovery Link Sent!</h3>
                <p style={{ color: "#475569", fontSize: "0.88rem", marginBottom: "1rem" }}>
                  If an account exists for <strong>{resetEmail}</strong>, check your inbox for instructions to reset your password.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setForgotMode(false);
                    setResetSent(false);
                    setResetEmail("");
                  }}
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="chidinma@example.com"
                    style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>

                <button type="submit" className="btn-gold" style={{ padding: "0.85rem" }}>
                  Send Recovery Link
                </button>

                <button type="button" className="btn-outline" onClick={() => setForgotMode(false)}>
                  ← Back to Login
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            <h2 style={{ marginBottom: "0.4rem" }}>Welcome Back</h2>
            <p style={{ color: "#475569", marginBottom: "1.5rem" }}>Sign in to continue learning on SkillsHub.ng</p>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chidinma@example.com"
                  style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <PasswordField
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ea580c",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer"
                    }}
                  >
                    Forgot Password?
                  </button>
                }
              />

              <button type="submit" className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.5rem" }}>
                Log In
              </button>
            </form>

            <p style={{ marginTop: "1.35rem", textAlign: "center", fontSize: "0.9rem" }}>
              New to SkillsHub.ng? <Link to="/register" style={{ color: "#ea580c", fontWeight: 700 }}>Create an Account</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const rules = validatePassword(password);
  const isPasswordStrong =
    rules.minLength && rules.hasUpper && rules.hasLower && rules.hasNumber && rules.hasSymbol;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isPasswordStrong) {
      setErrorMsg(
        "Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special symbol."
      );
      return;
    }

    setErrorMsg("");
    const userSession = { fullName, email, role };
    localStorage.setItem("skillshub_user", JSON.stringify(userSession));

    const existingAccounts = JSON.parse(localStorage.getItem("cb_accounts") || "{}");
    existingAccounts[email.toLowerCase()] = role;
    localStorage.setItem("cb_accounts", JSON.stringify(existingAccounts));

    alert(`Account created for ${fullName}!`);
    navigate(`/${role}-dashboard`);
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2.25rem", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 12px 30px rgba(10,37,64,0.06)" }}>
        <h2 style={{ marginBottom: "0.4rem" }}>Create Your Account</h2>
        <p style={{ color: "#475569", marginBottom: "1.5rem" }}>Join SkillsHub.ng as a Learner or Course Instructor</p>

        {errorMsg && (
          <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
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
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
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
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Account Type</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="student">Student / Learner</option>
              <option value="instructor">Course Instructor</option>
            </select>
          </div>

          <PasswordField
            label="Create Strong Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="e.g., Queen@2026"
          />

          {/* Live Security Checklist */}
          <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.82rem" }}>
            <p style={{ fontWeight: 700, color: "#0a2540", marginBottom: "0.35rem" }}>Password Security Requirements:</p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <li style={{ color: rules.minLength ? "#15803d" : "#64748b" }}>{rules.minLength ? "✓" : "○"} At least 8 characters</li>
              <li style={{ color: rules.hasUpper ? "#15803d" : "#64748b" }}>{rules.hasUpper ? "✓" : "○"} At least 1 uppercase letter (A–Z)</li>
              <li style={{ color: rules.hasLower ? "#15803d" : "#64748b" }}>{rules.hasLower ? "✓" : "○"} At least 1 lowercase letter (a–z)</li>
              <li style={{ color: rules.hasNumber ? "#15803d" : "#64748b" }}>{rules.hasNumber ? "✓" : "○"} At least 1 number (0–9)</li>
              <li style={{ color: rules.hasSymbol ? "#15803d" : "#64748b" }}>{rules.hasSymbol ? "✓" : "○"} At least 1 special symbol (@, #, $, !, etc.)</li>
            </ul>
          </div>

          <button type="submit" className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.25rem" }}>
            Create Account
          </button>
        </form>

        <p style={{ marginTop: "1.35rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "#ea580c", fontWeight: 700 }}>Log In</Link>
        </p>
      </div>
    </div>
  );
}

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
      <div style={{ background: "#0a2540", color: "#fff", padding: "2.25rem", borderRadius: "16px", border: "2px solid #f97316", boxShadow: "0 18px 40px rgba(0,0,0,0.25)" }}>
        <span className="hero-pill">RESTRICTED ACCESS</span>
        <h2 style={{ marginTop: "0.8rem", marginBottom: "0.4rem" }}>Executive Admin Login</h2>
        <p style={{ color: "#cbd5e1", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
          Authorized platform administrators only.
        </p>

        <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem", color: "#fdba74" }}>Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skillshub.ng"
              style={{ width: "100%", padding: "0.78rem", borderRadius: "8px", border: "1px solid #f97316" }}
            />
          </div>

          <PasswordField
            label={<span style={{ color: "#fdba74" }}>Security Password</span>}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn-gold" style={{ padding: "0.85rem", marginTop: "0.5rem" }}>
            Access Admin Control Panel
          </button>
        </form>
      </div>
    </div>
  );
}