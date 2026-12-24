import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";
import signatureImg from "../assets/signature.png";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

const TIMEFRAME_OPTIONS = [
  { id: "7d", label: "Last 7 Days", days: 7 },
  { id: "14d", label: "Last 2 Weeks", days: 14 },
  { id: "30d", label: "Last 1 Month", days: 30 },
  { id: "60d", label: "Last 2 Months", days: 60 },
  { id: "365d", label: "Last 1 Year", days: 365 },
  { id: "all", label: "All Time", days: null }
];

function filterByTimeframe(records, timeframeId) {
  const option = TIMEFRAME_OPTIONS.find((t) => t.id === timeframeId);
  if (!option || !option.days) return records;
  const cutoff = Date.now() - option.days * 24 * 60 * 60 * 1000;
  return records.filter((item) => {
    if (!item.enrolled_at) return true;
    const ts = new Date(item.enrolled_at).getTime();
    return Number.isNaN(ts) ? true : ts >= cutoff;
  });
}

function buildChartBuckets(records, timeframeId) {
  const bucketCount = timeframeId === "7d" ? 7 : timeframeId === "14d" ? 7 : 6;
  const option = TIMEFRAME_OPTIONS.find((t) => t.id === timeframeId);
  const totalDays = option?.days || 180;
  const stepMs = (totalDays * 24 * 60 * 60 * 1000) / bucketCount;
  const now = Date.now();

  const buckets = Array.from({ length: bucketCount }, (_, idx) => {
    const start = now - (bucketCount - idx) * stepMs;
    const end = now - (bucketCount - idx - 1) * stepMs;
    const labelDate = new Date(end);
    const label =
      timeframeId === "365d" || timeframeId === "all"
        ? labelDate.toLocaleDateString("en-NG", { month: "short", year: "2-digit" })
        : labelDate.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
    return { label, start, end, revenue: 0, students: 0 };
  });

  records.forEach((r) => {
    const ts = r.enrolled_at ? new Date(r.enrolled_at).getTime() : now;
    const amt = Number(r.amount_paid || r.price || 0);
    const target =
      buckets.find((b) => ts >= b.start && ts <= b.end) || buckets[buckets.length - 1];
    if (target) {
      target.revenue += amt;
      target.students += 1;
    }
  });

  return buckets;
}

// Reusable Profile Editor (Full Name, Phone, Email, Photo) & Change Password Panel
function ProfileEditorPanel({ currentUser, onSaved }) {
  const [fullName, setFullName] = useState(currentUser.fullName || "");
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [email, setEmail] = useState(currentUser.email || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Change Password state with show/hide eye toggles
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState("");
  const [pwdError, setPwdError] = useState("");

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setErrorMsg("Please choose an image smaller than 1.5MB.");
      return;
    }
    setErrorMsg("");
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(String(reader.result || ""));
      setFeedback("Photo selected — click 'Save Profile Changes' to apply.");
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setErrorMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ fullName, phone, email, avatarUrl })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Could not update profile.");
        setSaving(false);
        return;
      }

      const updatedUser = {
        ...currentUser,
        fullName: data.user?.fullName || fullName,
        phone: data.user?.phone ?? phone,
        email: data.user?.email || email,
        avatarUrl: data.user?.avatarUrl ?? avatarUrl
      };
      localStorage.setItem("skillshub_user", JSON.stringify(updatedUser));
      onSaved(updatedUser);
      setFeedback(data.message || "Profile details & picture updated!");
    } catch {
      const updatedUser = { ...currentUser, fullName, phone, email, avatarUrl };
      localStorage.setItem("skillshub_user", JSON.stringify(updatedUser));
      onSaved(updatedUser);
      setFeedback("Profile saved locally.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdFeedback("");
    setPwdError("");

    if (newPassword.length < 6) {
      setPwdError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("New password and confirmation do not match.");
      return;
    }

    setChangingPwd(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdError(data.message || "Could not change password.");
      } else {
        setPwdFeedback(data.message || "Password updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setPwdError("Unable to reach server to change password.");
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="two-col">
      {/* Profile Details & Picture Form */}
      <form
        onSubmit={handleSaveProfile}
        style={{
          background: "#ffffff",
          padding: "1.75rem",
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
          gap: "1rem"
        }}
      >
        <h3 style={{ color: "#0a2540", margin: 0 }}>Edit Profile &amp; Profile Picture</h3>

        <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", flexWrap: "wrap" }}>
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile avatar"
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #f59e0b"
              }}
            />
          ) : (
            <div
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "50%",
                background: "#0a2540",
                color: "#fbbf24",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                fontWeight: 800
              }}
            >
              {(fullName || "U").charAt(0).toUpperCase()}
            </div>
          )}

          <div style={{ flex: 1, minWidth: "180px" }}>
            <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
              Upload Profile Picture
            </label>
            <input type="file" accept="image/*" onChange={handlePhotoFileChange} style={{ maxWidth: "100%" }} />
            <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: "0.25rem" }}>
              JPG, PNG, or WebP (max 1.5MB) — or paste an image URL below.
            </div>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Profile Picture URL (Optional)
          </label>
          <input
            type="url"
            value={avatarUrl.startsWith("data:") ? "" : avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/your-photo.jpg"
            style={{ width: "100%", padding: "0.68rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            style={{ width: "100%", padding: "0.68rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 800 000 0000"
            style={{ width: "100%", padding: "0.68rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "0.68rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        {errorMsg && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "0.65rem 0.85rem", borderRadius: "8px", fontSize: "0.86rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        {feedback && (
          <div style={{ background: "#dcfce7", color: "#166534", padding: "0.65rem 0.85rem", borderRadius: "8px", fontSize: "0.86rem", fontWeight: 600 }}>
            {feedback}
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary" style={{ padding: "0.75rem" }}>
          {saving ? "Saving Profile..." : "Save Profile Changes"}
        </button>
      </form>

      {/* Change Password Form */}
      <form
        onSubmit={handleChangePassword}
        style={{
          background: "#ffffff",
          padding: "1.75rem",
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
          gap: "1rem"
        }}
      >
        <h3 style={{ color: "#0a2540", margin: 0 }}>Change or Reset Password</h3>
        <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0 }}>
          Update your current password below. If you forgot your password, sign out and use <strong>Forgot Password?</strong> on the login screen.
        </p>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Current Password *
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              type={showCurrentPwd ? "text" : "password"}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              style={{ width: "100%", padding: "0.68rem 2.6rem 0.68rem 0.8rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
            <button
              type="button"
              onClick={() => setShowCurrentPwd((p) => !p)}
              aria-label={showCurrentPwd ? "Hide current password" : "Show current password"}
              style={{ position: "absolute", right: "0.6rem", background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}
            >
              {showCurrentPwd ? "🙈" : "👁️"}
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            New Password *
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              type={showNewPwd ? "text" : "password"}
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{ width: "100%", padding: "0.68rem 2.6rem 0.68rem 0.8rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
            <button
              type="button"
              onClick={() => setShowNewPwd((p) => !p)}
              aria-label={showNewPwd ? "Hide new password" : "Show new password"}
              style={{ position: "absolute", right: "0.6rem", background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}
            >
              {showNewPwd ? "🙈" : "👁️"}
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, fontSize: "0.86rem", marginBottom: "0.35rem" }}>
            Confirm New Password *
          </label>
          <input
            type={showNewPwd ? "text" : "password"}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            style={{ width: "100%", padding: "0.68rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        {pwdError && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "0.65rem 0.85rem", borderRadius: "8px", fontSize: "0.86rem", fontWeight: 600 }}>
            {pwdError}
          </div>
        )}

        {pwdFeedback && (
          <div style={{ background: "#dcfce7", color: "#166534", padding: "0.65rem 0.85rem", borderRadius: "8px", fontSize: "0.86rem", fontWeight: 600 }}>
            {pwdFeedback}
          </div>
        )}

        <button type="submit" disabled={changingPwd} className="btn-primary" style={{ padding: "0.75rem" }}>
          {changingPwd ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 1. GLOBAL STUDENT LEARNING PORTAL (Responsive Mobile, Tablet & Desktop)
// ============================================================================
export function StudentDashboard() {
  const navigate = useNavigate();
  const [savedUser, setSavedUser] = useState(() =>
    JSON.parse(localStorage.getItem("skillshub_user") || "{}")
  );
  const [enrollments, setEnrollments] = useState([]);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [activeSection, setActiveSection] = useState("my-learning");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudentWorkspace() {
      try {
        const [enrRes, coursesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/enrollments/my`, { headers: getAuthHeaders() }),
          fetch(`${API_BASE_URL}/courses`)
        ]);
        if (enrRes.ok) setEnrollments(await enrRes.json());
        if (coursesRes.ok) {
          const dbCourses = await coursesRes.json();
          setCatalogCourses([...dbCourses, ...mockCourses]);
        } else {
          setCatalogCourses(mockCourses);
        }
      } catch (err) {
        console.error("Failed to fetch student workspace:", err);
        setCatalogCourses(mockCourses);
      } finally {
        setLoading(false);
      }
    }
    loadStudentWorkspace();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("skillshub_token");
    localStorage.removeItem("skillshub_user");
    navigate("/login");
  };

  const handleMarkCourseComplete = async (enrollmentId) => {
    try {
      await fetch(`${API_BASE_URL}/enrollments/${enrollmentId}/progress`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ progress: 100 })
      });
    } catch {
      // Immediate UI fallback
    }
    setEnrollments((prev) =>
      prev.map((item) => (item.id === enrollmentId ? { ...item, progress: 100 } : item))
    );
    setActiveSection("certificates");
  };

  const handleDownloadCertificate = (courseItem) => {
    const studentName = savedUser.fullName || "SkillsHub Learner";
    const signerName = courseItem.instructor_name || "Queen Corporate Services";
    const certCode = `SHNG-CERT-${new Date().getFullYear()}-${String(courseItem.id).padStart(4, "0")}`;
    const issueDate = new Date().toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    const certWindow = window.open("", "_blank", "width=950,height=700");
    if (!certWindow) return;

    certWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}/" />
          <title>Certificate - ${courseItem.title}</title>
          <style>
            @page { size: landscape; margin: 0; }
            body {
              margin: 0;
              padding: 28px;
              font-family: 'Georgia', serif;
              background: #f8fafc;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              box-sizing: border-box;
            }
            .cert-frame {
              width: 900px;
              background: #ffffff;
              border: 12px solid #0a2540;
              outline: 4px solid #f59e0b;
              outline-offset: -20px;
              padding: 44px 56px;
              text-align: center;
              box-sizing: border-box;
              box-shadow: 0 20px 45px rgba(10, 37, 64, 0.14);
            }
            .brand {
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 24px;
              font-weight: 800;
              color: #0a2540;
              letter-spacing: 1px;
            }
            .brand span { color: #d97706; }
            .subtitle {
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 3px;
              color: #64748b;
              margin-top: 6px;
            }
            h1 {
              font-size: 38px;
              color: #0a2540;
              margin: 18px 0 8px;
              letter-spacing: 2px;
            }
            .present {
              font-size: 16px;
              color: #475569;
              font-style: italic;
            }
            .recipient {
              font-size: 34px;
              font-weight: bold;
              color: #d97706;
              border-bottom: 2px solid #cbd5e1;
              display: inline-block;
              padding: 6px 36px;
              margin: 12px 0 16px;
            }
            .course-title {
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 22px;
              font-weight: 700;
              color: #0a2540;
              margin: 10px 0 6px;
            }
            .track {
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 14px;
              color: #475569;
              margin-bottom: 24px;
            }
            .footer-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 20px;
              padding-top: 16px;
              border-top: 1px solid #e2e8f0;
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 13px;
              color: #334155;
            }
            .sig-block {
              width: 250px;
              text-align: center;
            }
            .cursive-sig {
              font-family: 'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive;
              font-size: 30px;
              color: #0a2540;
              line-height: 1.1;
              margin-bottom: 4px;
              transform: rotate(-2deg);
            }
            .sig-img {
              max-height: 56px;
              max-width: 200px;
              margin: 0 auto 4px;
              display: block;
              object-fit: contain;
            }
            .registrar-stamp {
              display: inline-block;
              border: 1.5px solid #0a2540;
              color: #0a2540;
              font-size: 10px;
              font-weight: 800;
              letter-spacing: 1.5px;
              padding: 5px 12px;
              border-radius: 4px;
              margin-bottom: 8px;
              text-transform: uppercase;
              background: #f8fafc;
            }
            .sig-line {
              border-top: 1.5px solid #0a2540;
              padding-top: 6px;
              font-weight: 700;
            }
            .seal {
              background: #0a2540;
              color: #fbbf24;
              border: 2px solid #f59e0b;
              border-radius: 50%;
              width: 82px;
              height: 82px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 800;
              font-size: 11px;
              line-height: 1.25;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          </style>
        </head>
        <body>
          <div class="cert-frame">
            <div class="brand">SkillsHub<span>.ng</span></div>
            <div class="subtitle">Nigeria's Practical Business &amp; Digital Skills Academy</div>
            <h1>CERTIFICATE OF COMPLETION</h1>
            <div class="present">This is proudly presented to</div>
            <div class="recipient">${studentName}</div>
            <div class="present">for successfully completing 100% of the practical curriculum in</div>
            <div class="course-title">${courseItem.title}</div>
            <div class="track">Specialization Track: ${courseItem.category} • Faculty: ${signerName}</div>
            <div class="footer-row">
              <div class="sig-block">
                <img
                  src="${signatureImg}"
                  alt=""
                  class="sig-img"
                  onerror="this.style.display='none'; document.getElementById('fallback-sig').style.display='block';"
                />
                <div id="fallback-sig" class="cursive-sig" style="display:none;">${signerName}</div>
                <div class="sig-line">
                  ${signerName}<br/>
                  <span style="font-weight:400;color:#64748b;">Lead Faculty &amp; Director, SkillsHub.ng</span>
                </div>
              </div>
              <div class="seal">VERIFIED<br/>SKILLSHUB<br/>2026</div>
              <div class="sig-block">
                <div class="registrar-stamp">✓ ACADEMIC REGISTRAR VERIFIED</div>
                <div class="sig-line">
                  Issued: ${issueDate}<br/>
                  <span style="font-weight:400;color:#64748b;">Credential ID: ${certCode}</span>
                </div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 350);
            };
          </script>
        </body>
      </html>
    `);
    certWindow.document.close();
  };

  const completedCourses = enrollments.filter((e) => Number(e.progress) >= 100);
  const avgCompletion =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + Number(e.progress || 0), 0) / enrollments.length
        )
      : 0;

  const navItems = [
    { id: "my-learning", label: "My Learning", icon: "🎓", count: enrollments.length },
    { id: "explore", label: "Explore Catalog", icon: "🧭" },
    { id: "certificates", label: "Certificates & Badges", icon: "🏆", count: completedCourses.length },
    { id: "receipts", label: "Billing & Receipts", icon: "🧾" },
    { id: "profile", label: "Edit Profile", icon: "👤" }
  ];

  return (
    <div className="dashboard-layout student-layout" style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div className="portal-mobile-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <button
            type="button"
            className="portal-mobile-menu-btn"
            aria-label="Open student navigation"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <div>
            <div style={{ fontSize: "0.68rem", color: "#fbbf24", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Learner Campus
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {navItems.find((n) => n.id === activeSection)?.label || "My Learning"}
            </div>
          </div>
        </div>
        <button type="button" onClick={() => setActiveSection("explore")} className="btn-gold" style={{ padding: "0.42rem 0.75rem", fontSize: "0.78rem" }}>
          + Courses
        </button>
      </div>

      <div className={`portal-sidebar-backdrop ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside
        className={`dashboard-sidebar student-sidebar ${sidebarOpen ? "open" : ""}`}
        style={{
          background: "#0a2540",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5rem 1rem"
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <div>
              <Link to="/" style={{ textDecoration: "none", color: "#ffffff", fontSize: "1.25rem", fontWeight: 800 }}>
                SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
              </Link>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
                Learner Campus
              </div>
            </div>
            <button type="button" className="portal-sidebar-close" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}>
              ✕
            </button>
          </div>

          <nav className="sidebar-nav" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setSidebarOpen(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.45rem",
                    padding: "0.72rem 0.85rem",
                    borderRadius: "10px",
                    border: "none",
                    background: active ? "#f59e0b" : "transparent",
                    color: active ? "#0a2540" : "#e2e8f0",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <span>{item.icon} &nbsp;{item.label}</span>
                  {typeof item.count === "number" && (
                    <span
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.12rem 0.5rem",
                        borderRadius: "999px",
                        background: active ? "#0a2540" : "rgba(255,255,255,0.15)",
                        color: "#ffffff",
                        fontWeight: 700
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.9rem", marginTop: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.82rem", color: "#cbd5e1", marginBottom: "0.75rem", padding: "0 0.25rem" }}>
            {savedUser.avatarUrl ? (
              <img src={savedUser.avatarUrl} alt="Avatar" style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid #f59e0b" }} />
            ) : (
              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#f59e0b", color: "#0a2540", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>
                {(savedUser.fullName || "L").charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ overflow: "hidden" }}>
              <strong style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{savedUser.fullName || "Learner"}</strong>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{savedUser.email}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link
              to="/contact"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "0.55rem",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.1)",
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 600,
                textDecoration: "none"
              }}
            >
              💬 Support
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                flex: 1,
                padding: "0.55rem",
                borderRadius: "8px",
                border: "1px solid rgba(248,113,113,0.45)",
                background: "rgba(239,68,68,0.15)",
                color: "#fecaca",
                fontWeight: 600,
                fontSize: "0.82rem",
                cursor: "pointer"
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main student-main" style={{ padding: "2rem 2.25rem" }}>
        <div
          style={{
            background: "linear-gradient(135deg, #0a2540 0%, #1e3a8a 100%)",
            color: "#ffffff",
            padding: "1.6rem 1.75rem",
            borderRadius: "16px",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem"
          }}
        >
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, background: "rgba(245,158,11,0.2)", color: "#fbbf24", padding: "0.25rem 0.65rem", borderRadius: "999px" }}>
              ACTIVE STUDENT ACCOUNT
            </span>
            <h1 style={{ fontSize: "1.6rem", marginTop: "0.5rem" }}>
              Welcome back, {savedUser.fullName || "Learner"}!
            </h1>
            <p style={{ color: "#cbd5e1", fontSize: "0.9rem", marginTop: "0.25rem" }}>
              Build practical business, compliance, and digital skills with verified Nigerian experts.
            </p>
          </div>
          <button type="button" onClick={() => setActiveSection("explore")} className="btn-gold">
            + Enroll in a New Course
          </button>
        </div>

        <div className="kpi-grid" style={{ marginBottom: "1.75rem" }}>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>ENROLLED COURSES</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#0a2540", marginTop: "0.2rem" }}>{enrollments.length}</div>
          </div>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>AVERAGE COMPLETION</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#16a34a", marginTop: "0.2rem" }}>
              {avgCompletion}%
            </div>
          </div>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>CERTIFICATES EARNED</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#d97706", marginTop: "0.2rem" }}>
              {completedCourses.length}
            </div>
          </div>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>LEARNING STATUS</div>
            <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0a2540", marginTop: "0.4rem" }}>
              {completedCourses.length > 0 ? "🏆 Certified" : enrollments.length > 0 ? "🔥 In Progress" : "Ready to Start"}
            </div>
          </div>
        </div>

        {activeSection === "my-learning" && (
          <div>
            <h2 style={{ marginBottom: "1.1rem", color: "#0a2540" }}>My Unlocked Courses ({enrollments.length})</h2>
            {loading ? (
              <p>Loading your courses...</p>
            ) : enrollments.length === 0 ? (
              <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "14px", border: "1px solid #e2e8f0", textAlign: "center" }}>
                <h3>Your learning library is ready</h3>
                <p style={{ color: "#64748b", maxWidth: "480px", margin: "0.5rem auto 1.25rem" }}>
                  Once you enroll in any course or an administrator unlocks access to your paid program, your HD video lessons will appear right here.
                </p>
                <button type="button" onClick={() => setActiveSection("explore")} className="btn-primary">
                  Browse Recommended Courses →
                </button>
              </div>
            ) : (
              <div className="course-grid">
                {enrollments.map((item) => {
                  const pct = Math.min(100, Number(item.progress || 0));
                  const isDone = pct >= 100;
                  return (
                    <div key={item.id} style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <span className="course-badge">{item.category} • {isDone ? "COMPLETED" : "UNLOCKED"}</span>
                        <h3 style={{ marginTop: "0.4rem" }}>{item.title}</h3>
                        <p style={{ fontSize: "0.86rem", color: "#64748b", marginTop: "0.2rem" }}>
                          Instructor: <strong>{item.instructor_name}</strong>
                        </p>

                        <div style={{ marginTop: "1rem" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "#475569", marginBottom: "0.3rem" }}>
                            <span>Course Progress</span>
                            <strong>{pct}%</strong>
                          </div>
                          <div style={{ height: "7px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                            <div style={{ width: `${pct}%`, height: "100%", background: isDone ? "#16a34a" : "#f59e0b" }} />
                          </div>
                        </div>
                      </div>

                      <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                        <Link to={`/learn/${item.course_id}`} className="btn-gold" style={{ width: "100%", textAlign: "center" }}>
                          ▶ Watch HD Lesson
                        </Link>
                        {isDone ? (
                          <button
                            type="button"
                            onClick={() => handleDownloadCertificate(item)}
                            className="btn-primary"
                            style={{ width: "100%", background: "#16a34a" }}
                          >
                            🏆 Download Certificate (PDF)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkCourseComplete(item.id)}
                            className="btn-outline"
                            style={{ width: "100%", fontSize: "0.84rem" }}
                          >
                            ✓ Mark 100% Complete &amp; Unlock Certificate
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeSection === "explore" && (
          <div>
            <h2 style={{ marginBottom: "1.1rem", color: "#0a2540" }}>Available Courses on SkillsHub.ng</h2>
            <div className="course-grid">
              {catalogCourses.map((c) => (
                <div key={c.id} style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <span className="course-badge">{c.category}</span>
                    <h3 style={{ marginTop: "0.35rem" }}>{c.title}</h3>
                    <p style={{ fontSize: "0.84rem", color: "#64748b", margin: "0.3rem 0" }}>
                      By {c.instructor_name || c.instructor || "SkillsHub Faculty"}
                    </p>
                    <p style={{ fontSize: "0.88rem", color: "#475569" }}>{c.description}</p>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.1rem", paddingTop: "0.85rem", borderTop: "1px solid #f1f5f9", gap: "0.5rem", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1.1rem", color: "#ea580c" }}>₦{Number(c.price).toLocaleString()}</strong>
                    <Link to={`/checkout/${c.id}`} className="btn-primary" style={{ padding: "0.45rem 0.9rem", fontSize: "0.85rem" }}>
                      Enroll Now →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === "certificates" && (
          <div>
            <h2 style={{ marginBottom: "0.5rem", color: "#0a2540" }}>Verified SkillsHub.ng Certificates ({completedCourses.length})</h2>
            <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
              Complete 100% of any enrolled course to generate and download your official signed SkillsHub.ng Certificate of Completion.
            </p>

            {completedCourses.length === 0 ? (
              <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "14px", border: "1px solid #e2e8f0", textAlign: "center" }}>
                <h3>No completed courses yet</h3>
                <p style={{ color: "#64748b", margin: "0.5rem auto 1.25rem", maxWidth: "460px" }}>
                  Go to <strong>My Learning</strong>, watch your course lessons, and click <strong>"Mark 100% Complete"</strong> to unlock your downloadable certificate immediately.
                </p>
                <button type="button" onClick={() => setActiveSection("my-learning")} className="btn-primary">
                  Go to My Learning →
                </button>
              </div>
            ) : (
              <div className="course-grid">
                {completedCourses.map((cert) => (
                  <div
                    key={cert.id}
                    style={{
                      background: "#ffffff",
                      padding: "1.5rem",
                      borderRadius: "14px",
                      border: "2px solid #f59e0b",
                      boxShadow: "0 10px 25px rgba(10,37,64,0.06)"
                    }}
                  >
                    <span className="course-badge" style={{ background: "#dcfce7", color: "#166534" }}>
                      🏆 VERIFIED CERTIFICATE READY
                    </span>
                    <h3 style={{ marginTop: "0.5rem", color: "#0a2540" }}>{cert.title}</h3>
                    <p style={{ fontSize: "0.86rem", color: "#475569", margin: "0.35rem 0" }}>
                      Recipient: <strong>{savedUser.fullName || "Learner"}</strong>
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "#64748b" }}>
                      Signed by: {cert.instructor_name} • Certificate ID: <strong>SHNG-CERT-{new Date().getFullYear()}-{String(cert.id).padStart(4, "0")}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDownloadCertificate(cert)}
                      className="btn-gold"
                      style={{ width: "100%", marginTop: "1.1rem" }}
                    >
                      ⬇ Download / Print Certificate (PDF)
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "receipts" && (
          <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <h3 style={{ marginBottom: "1rem" }}>Payment &amp; Access History</h3>
            {enrollments.length === 0 ? (
              <p style={{ color: "#64748b" }}>No course transactions yet.</p>
            ) : (
              <div className="table-responsive">
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                      <th style={{ padding: "0.75rem" }}>Course</th>
                      <th style={{ padding: "0.75rem" }}>Reference</th>
                      <th style={{ padding: "0.75rem" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.map((e) => (
                      <tr key={e.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "0.75rem", fontWeight: 600 }}>{e.title}</td>
                        <td style={{ padding: "0.75rem" }}>{e.payment_reference || "ADMIN_GRANTED"}</td>
                        <td style={{ padding: "0.75rem", color: "#16a34a", fontWeight: 700 }}>PAID / ACTIVE</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeSection === "profile" && (
          <ProfileEditorPanel currentUser={savedUser} onSaved={setSavedUser} />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// 2. GLOBAL INSTRUCTOR / TUTOR CREATOR STUDIO (Responsive Mobile, Tablet & Desktop)
// ============================================================================
export function InstructorDashboard() {
  const navigate = useNavigate();
  const [savedUser, setSavedUser] = useState(() =>
    JSON.parse(localStorage.getItem("skillshub_user") || "{}")
  );
  const [courses, setCourses] = useState([]);
  const [instructorEnrollments, setInstructorEnrollments] = useState([]);
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState("30d");
  const [activeTab, setActiveTab] = useState("studio");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("CAC & Compliance");
  const [price, setPrice] = useState("15000");
  const [videoUrl, setVideoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCourses = async () => {
    try {
      const [coursesRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/courses`),
        fetch(`${API_BASE_URL}/instructor/analytics`, { headers: getAuthHeaders() })
      ]);
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (analyticsRes.ok) setInstructorEnrollments(await analyticsRes.json());
    } catch (err) {
      console.error("Error loading instructor data:", err);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`${API_BASE_URL}/courses`),
      fetch(`${API_BASE_URL}/instructor/analytics`, { headers: getAuthHeaders() })
    ])
      .then(async ([coursesRes, analyticsRes]) => {
        if (cancelled) return;
        if (coursesRes.ok) setCourses(await coursesRes.json());
        if (analyticsRes.ok) setInstructorEnrollments(await analyticsRes.json());
      })
      .catch((err) => {
        console.error("Error loading instructor data:", err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("skillshub_token");
    localStorage.removeItem("skillshub_user");
    navigate("/login");
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("CAC & Compliance");
    setPrice("15000");
    setVideoUrl("");
    setDescription("");
  };

  const handleEditClick = (course) => {
    setEditingId(course.id);
    setTitle(course.title);
    setCategory(course.category);
    setPrice(String(course.price));
    setVideoUrl(course.video_url || "");
    setDescription(course.description || "");
    setActiveTab("studio");
    setStatusMsg(`Editing "${course.title}" — update fields below and save.`);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");

    try {
      const url = editingId ? `${API_BASE_URL}/courses/${editingId}` : `${API_BASE_URL}/courses`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({ title, category, price: Number(price), videoUrl, description })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Could not save course.");
      } else {
        await loadCourses();
        setStatusMsg(editingId ? "Course updated successfully!" : "New course published with HD video access!");
        resetForm();
      }
    } catch {
      setStatusMsg("Unable to reach SkillsHub.ng server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const totalCatalogValue = courses.reduce((acc, c) => acc + Number(c.price || 0), 0);
  const filteredInstructorEnrollments = filterByTimeframe(instructorEnrollments, analyticsTimeframe);
  const periodGrossRevenue = filteredInstructorEnrollments.reduce(
    (sum, item) => sum + Number(item.amount_paid || 0),
    0
  );
  const periodNetEarnings = Math.round(periodGrossRevenue * 0.8);
  const instructorChartData = buildChartBuckets(filteredInstructorEnrollments, analyticsTimeframe);
  const maxInstructorChartRevenue = Math.max(1, ...instructorChartData.map((b) => b.revenue));

  const instructorNavItems = [
    { id: "studio", label: "Course Builder", icon: "🎬" },
    { id: "catalog", label: "My Published Courses", icon: "📚", count: courses.length },
    { id: "earnings", label: "Revenue & Insights", icon: "💰" },
    { id: "profile", label: "Edit Profile", icon: "👤" }
  ];

  return (
    <div className="dashboard-layout instructor-layout" style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div className="portal-mobile-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <button
            type="button"
            className="portal-mobile-menu-btn"
            aria-label="Open instructor navigation"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <div>
            <div style={{ fontSize: "0.68rem", color: "#fbbf24", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Instructor Studio
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {instructorNavItems.find((n) => n.id === activeTab)?.label || "Course Builder"}
            </div>
          </div>
        </div>
      </div>

      <div className={`portal-sidebar-backdrop ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside
        className={`dashboard-sidebar instructor-sidebar ${sidebarOpen ? "open" : ""}`}
        style={{
          background: "#0a2540",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5rem 1rem"
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <div>
              <Link to="/" style={{ textDecoration: "none", color: "#ffffff", fontSize: "1.25rem", fontWeight: 800 }}>
                SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
              </Link>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
                Instructor Creator Studio
              </div>
            </div>
            <button type="button" className="portal-sidebar-close" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}>
              ✕
            </button>
          </div>

          <nav className="sidebar-nav" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {instructorNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.45rem",
                    padding: "0.72rem 0.85rem",
                    borderRadius: "10px",
                    border: "none",
                    background: active ? "#f59e0b" : "transparent",
                    color: active ? "#0a2540" : "#e2e8f0",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <span>{item.icon} &nbsp;{item.label}</span>
                  {typeof item.count === "number" && (
                    <span style={{ fontSize: "0.75rem", padding: "0.12rem 0.5rem", borderRadius: "999px", background: active ? "#0a2540" : "rgba(255,255,255,0.15)", color: "#fff" }}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.9rem", marginTop: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.82rem", color: "#cbd5e1", marginBottom: "0.75rem", padding: "0 0.25rem" }}>
            {savedUser.avatarUrl ? (
              <img src={savedUser.avatarUrl} alt="Avatar" style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid #f59e0b" }} />
            ) : (
              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#f59e0b", color: "#0a2540", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>
                {(savedUser.fullName || "I").charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ overflow: "hidden" }}>
              <strong style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{savedUser.fullName || "Faculty Instructor"}</strong>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{savedUser.email}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "0.58rem",
              borderRadius: "8px",
              border: "1px solid rgba(248,113,113,0.45)",
              background: "rgba(239,68,68,0.15)",
              color: "#fecaca",
              fontWeight: 600,
              fontSize: "0.83rem",
              cursor: "pointer"
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="dashboard-main instructor-main" style={{ padding: "2rem 2.25rem" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <span className="course-badge">FACULTY CREATOR PORTAL</span>
          <h1 style={{ marginTop: "0.35rem", color: "#0a2540" }}>Instructor Studio — {savedUser.fullName}</h1>
          <p style={{ color: "#64748b" }}>Create structured video courses, update pricing, and track learner performance.</p>
        </div>

        <div className="kpi-grid" style={{ marginBottom: "1.75rem" }}>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>PUBLISHED COURSES</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#0a2540", marginTop: "0.2rem" }}>{courses.length}</div>
          </div>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>CATALOG VALUATION</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#16a34a", marginTop: "0.2rem" }}>₦{totalCatalogValue.toLocaleString()}</div>
          </div>
          <div className="kpi-card" style={{ background: "#ffffff", padding: "1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>INSTRUCTOR RATING</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#d97706", marginTop: "0.2rem" }}>4.9 ★</div>
          </div>
        </div>

        {statusMsg && (
          <p style={{ color: "#0a2540", background: "#fff7ed", border: "1px solid #fdba74", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.5rem", fontWeight: 600 }}>
            {statusMsg}
          </p>
        )}

        {activeTab === "studio" && (
          <div className="two-col">
            <form
              onSubmit={handleSaveCourse}
              style={{ background: "#fff", padding: "1.6rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <h2>{editingId ? "Edit Course Details & Price" : "Publish a New Video Course"}</h2>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Complete CAC Annual Returns Masterclass"
                  style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option>CAC &amp; Compliance</option>
                  <option>Tax &amp; SCUML</option>
                  <option>Paid Advertising</option>
                  <option>AI &amp; Content Systems</option>
                  <option>Web &amp; Tech Skills</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Price (₦) *</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>
                  Course Video URL (YouTube Unlisted or .MP4 Link)
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Syllabus &amp; Summary *</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe modules, outcomes, and practical skills..."
                  style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <button type="submit" disabled={saving} className="btn-primary" style={{ padding: "0.8rem" }}>
                {saving ? "Saving..." : editingId ? "Save Course Changes" : "Publish Course to Catalog"}
              </button>

              {editingId && (
                <button type="button" onClick={resetForm} className="btn-outline">
                  Cancel Editing
                </button>
              )}
            </form>

            <div>
              <h2 style={{ marginBottom: "1rem" }}>Your Published Courses ({courses.length})</h2>
              {courses.length === 0 ? (
                <div className="empty-state">
                  <p>No custom courses in MySQL yet. Use the Course Builder on the left to publish your first course!</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {courses.map((c) => (
                    <div key={c.id} style={{ background: "#fff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                      <span className="course-badge">{c.category}</span>
                      <h3 style={{ marginTop: "0.3rem" }}>{c.title}</h3>
                      <p style={{ fontSize: "0.88rem", color: "#475569" }}>{c.description}</p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                        <span style={{ fontWeight: 800, color: "#ea580c", fontSize: "1.1rem" }}>
                          ₦{Number(c.price).toLocaleString()}
                        </span>
                        <button type="button" onClick={() => handleEditClick(c)} className="btn-outline" style={{ padding: "0.4rem 0.9rem" }}>
                          Edit Course / Price / Video
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "catalog" && (
          <div className="course-grid">
            {courses.map((c) => (
              <div key={c.id} style={{ background: "#fff", padding: "1.4rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span className="course-badge">{c.category}</span>
                <h3 style={{ marginTop: "0.35rem" }}>{c.title}</h3>
                <p style={{ fontSize: "0.88rem", color: "#64748b", margin: "0.35rem 0" }}>{c.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <strong>₦{Number(c.price).toLocaleString()}</strong>
                  <button type="button" onClick={() => handleEditClick(c)} className="btn-primary" style={{ padding: "0.4rem 0.85rem", fontSize: "0.84rem" }}>
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "earnings" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ background: "#fff", padding: "1.35rem 1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <h3 style={{ color: "#0a2540" }}>Instructor Revenue &amp; Student Enrollment Insights</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Filter your student sign-ups and earnings across any date window.
                </p>
              </div>
              <div className="filter-bar" style={{ width: "auto" }}>
                {TIMEFRAME_OPTIONS.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setAnalyticsTimeframe(tf.id)}
                    style={{
                      padding: "0.45rem 0.85rem",
                      borderRadius: "999px",
                      border: analyticsTimeframe === tf.id ? "none" : "1px solid #cbd5e1",
                      background: analyticsTimeframe === tf.id ? "#0a2540" : "#f8fafc",
                      color: analyticsTimeframe === tf.id ? "#ffffff" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      cursor: "pointer"
                    }}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card" style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 700 }}>
                  STUDENTS ENROLLED ({TIMEFRAME_OPTIONS.find((t) => t.id === analyticsTimeframe)?.label.toUpperCase()})
                </div>
                <div style={{ fontSize: "1.85rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>
                  {filteredInstructorEnrollments.length}
                </div>
              </div>
              <div className="kpi-card" style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 700 }}>GROSS COURSE REVENUE</div>
                <div style={{ fontSize: "1.85rem", fontWeight: 800, color: "#ea580c", marginTop: "0.25rem" }}>
                  ₦{periodGrossRevenue.toLocaleString()}
                </div>
              </div>
              <div className="kpi-card" style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 700 }}>YOUR NET PAYOUT (80%)</div>
                <div style={{ fontSize: "1.85rem", fontWeight: 800, color: "#16a34a", marginTop: "0.25rem" }}>
                  ₦{periodNetEarnings.toLocaleString()}
                </div>
              </div>
            </div>

            <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ color: "#0a2540", marginBottom: "1rem" }}>
                Revenue &amp; Enrollment Trend ({TIMEFRAME_OPTIONS.find((t) => t.id === analyticsTimeframe)?.label})
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${instructorChartData.length}, minmax(36px, 1fr))`, gap: "0.5rem", alignItems: "end", height: "200px", padding: "1rem 0.25rem 0", borderBottom: "2px solid #e2e8f0" }}>
                {instructorChartData.map((bar, idx) => {
                  const heightPct = bar.revenue > 0 ? Math.max(14, Math.round((bar.revenue / maxInstructorChartRevenue) * 100)) : 6;
                  return (
                    <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                      <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#0a2540", marginBottom: "0.3rem" }}>
                        {bar.revenue > 0 ? `₦${(bar.revenue / 1000).toFixed(0)}k` : "₦0"}
                      </span>
                      <div
                        title={`${bar.label}: ${bar.students} student(s) • ₦${bar.revenue.toLocaleString()}`}
                        style={{
                          width: "100%",
                          maxWidth: "46px",
                          height: `${heightPct}%`,
                          background: bar.revenue > 0 ? "linear-gradient(180deg, #f59e0b 0%, #0a2540 100%)" : "#e2e8f0",
                          borderRadius: "8px 8px 0 0",
                          transition: "height 0.3s ease"
                        }}
                      />
                      <span style={{ fontSize: "0.68rem", color: "#64748b", marginTop: "0.35rem" }}>{bar.students}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${instructorChartData.length}, minmax(36px, 1fr))`, gap: "0.5rem", textAlign: "center", marginTop: "0.45rem" }}>
                {instructorChartData.map((bar, idx) => (
                  <div key={idx} style={{ fontSize: "0.68rem", fontWeight: 600, color: "#475569" }}>{bar.label}</div>
                ))}
              </div>
            </div>

            <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ color: "#0a2540", marginBottom: "0.9rem" }}>
                Enrolled Students in Selected Period ({filteredInstructorEnrollments.length})
              </h4>
              {filteredInstructorEnrollments.length === 0 ? (
                <p style={{ color: "#64748b" }}>No student enrollments recorded in this timeframe yet.</p>
              ) : (
                <div className="table-responsive">
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                        <th style={{ padding: "0.65rem" }}>Student Name</th>
                        <th style={{ padding: "0.65rem" }}>Course</th>
                        <th style={{ padding: "0.65rem" }}>Amount Paid</th>
                        <th style={{ padding: "0.65rem" }}>Date Enrolled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInstructorEnrollments.map((enr) => (
                        <tr key={enr.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "0.65rem", fontWeight: 600 }}>{enr.student_name || "Learner"}</td>
                          <td style={{ padding: "0.65rem" }}>{enr.course_title}</td>
                          <td style={{ padding: "0.65rem", color: "#16a34a", fontWeight: 700 }}>₦{Number(enr.amount_paid || 0).toLocaleString()}</td>
                          <td style={{ padding: "0.65rem", color: "#64748b" }}>
                            {enr.enrolled_at ? new Date(enr.enrolled_at).toLocaleDateString("en-NG") : "Recent"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <ProfileEditorPanel currentUser={savedUser} onSaved={setSavedUser} />
        )}
      </main>
    </div>
  );
}

export { AdminDashboard } from "./AdminDashboard";
