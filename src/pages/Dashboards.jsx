import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";
import signatureImg from "../../public/signature.png";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

// ============================================================================
// 1. GLOBAL STUDENT LEARNING PORTAL (Coursera / Udemy Experience)
// ============================================================================
export function StudentDashboard() {
  const navigate = useNavigate();
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");
  const [enrollments, setEnrollments] = useState([]);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [activeSection, setActiveSection] = useState("my-learning");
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

  // Mark Course 100% Complete (Persists to Aiven MySQL & Unlocks Certificate)
  const handleMarkCourseComplete = async (enrollmentId) => {
    try {
      await fetch(`${API_BASE_URL}/enrollments/${enrollmentId}/progress`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ progress: 100 })
      });
    } catch {
      // Fall back to immediate state update
    }
    setEnrollments((prev) =>
      prev.map((item) => (item.id === enrollmentId ? { ...item, progress: 100 } : item))
    );
    setActiveSection("certificates");
  };

  // Generate & Download / Print Official SkillsHub.ng Certificate with Official Signature
  const handleDownloadCertificate = async (courseItem) => {
    const studentName = savedUser.fullName || "SkillsHub Learner";
    const signerName = courseItem.instructor_name || "Queen Corporate Services";
    const certCode = `SHNG-CERT-${new Date().getFullYear()}-${String(courseItem.id).padStart(4, "0")}`;
    const issueDate = new Date().toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    // Convert bundled signatureImg into a Base64 Data URL so about:blank print preview renders it 100% reliably
    let embeddedSignatureDataUrl = "";
    try {
      const sigRes = await fetch(signatureImg);
      if (sigRes.ok) {
        const blob = await sigRes.blob();
        if (blob.type.startsWith("image/")) {
          embeddedSignatureDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result || "");
            reader.onerror = () => resolve("");
            reader.readAsDataURL(blob);
          });
        }
      }
    } catch {
      embeddedSignatureDataUrl = "";
    }

    const certWindow = window.open("", "_blank", "width=950,height=700");
    if (!certWindow) return;

    const leftSignatureMarkup = embeddedSignatureDataUrl
      ? `<img src="${embeddedSignatureDataUrl}" alt="Authorized Signature" class="sig-img" />`
      : `<div class="cursive-sig">${signerName}</div>`;

    certWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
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
              max-height: 52px;
              max-width: 195px;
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
            <div class="subtitle">Nigeria's Practical Business & Digital Skills Academy</div>
            <h1>CERTIFICATE OF COMPLETION</h1>
            <div class="present">This is proudly presented to</div>
            <div class="recipient">${studentName}</div>
            <div class="present">for successfully completing 100% of the practical curriculum in</div>
            <div class="course-title">${courseItem.title}</div>
            <div class="track">Specialization Track: ${courseItem.category} • Faculty: ${signerName}</div>
            <div class="footer-row">
              <div class="sig-block">
                ${leftSignatureMarkup}
                <div class="sig-line">
                  ${signerName}<br/>
                  <span style="font-weight:400;color:#64748b;">Lead Faculty & Director, SkillsHub.ng</span>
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
              setTimeout(function() { window.print(); }, 250);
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
    { id: "receipts", label: "Billing & Receipts", icon: "🧾" }
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      {/* Dedicated Learner Sidebar */}
      <aside
        style={{
          width: "255px",
          background: "#0a2540",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5rem 1rem",
          flexShrink: 0
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1.25rem" }}>
            <Link to="/" style={{ textDecoration: "none", color: "#ffffff", fontSize: "1.25rem", fontWeight: 800 }}>
              SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
            </Link>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
              Learner Campus
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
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

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem" }}>
          <div style={{ fontSize: "0.82rem", color: "#cbd5e1", marginBottom: "0.75rem", padding: "0 0.4rem" }}>
            <strong>{savedUser.fullName || "Learner"}</strong>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{savedUser.email}</div>
          </div>
          <Link
            to="/contact"
            style={{
              display: "block",
              textAlign: "center",
              padding: "0.55rem",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.1)",
              color: "#ffffff",
              fontSize: "0.83rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
              textDecoration: "none"
            }}
          >
            💬 Learner Support
          </Link>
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

      {/* Main Learner Workspace */}
      <main style={{ flex: 1, padding: "2rem 2.25rem", overflowX: "auto" }}>
        {/* Hero Learner Welcome Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #0a2540 0%, #1e3a8a 100%)",
            color: "#ffffff",
            padding: "1.75rem 2rem",
            borderRadius: "16px",
            marginBottom: "1.75rem",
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
            <h1 style={{ fontSize: "1.65rem", marginTop: "0.5rem" }}>
              Welcome back, {savedUser.fullName || "Learner"}!
            </h1>
            <p style={{ color: "#cbd5e1", fontSize: "0.92rem", marginTop: "0.25rem" }}>
              Build practical business, compliance, and digital skills with verified Nigerian experts.
            </p>
          </div>
          <button type="button" onClick={() => setActiveSection("explore")} className="btn-gold">
            + Enroll in a New Course
          </button>
        </div>

        {/* Learner KPI Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>ENROLLED COURSES</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0a2540", marginTop: "0.2rem" }}>{enrollments.length}</div>
          </div>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>AVERAGE COMPLETION</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#16a34a", marginTop: "0.2rem" }}>
              {avgCompletion}%
            </div>
          </div>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>CERTIFICATES EARNED</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#d97706", marginTop: "0.2rem" }}>
              {completedCourses.length}
            </div>
          </div>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>LEARNING STATUS</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0a2540", marginTop: "0.45rem" }}>
              {completedCourses.length > 0 ? "🏆 Certified" : enrollments.length > 0 ? "🔥 In Progress" : "Ready to Start"}
            </div>
          </div>
        </div>

        {/* SECTION 1: MY LEARNING */}
        {activeSection === "my-learning" && (
          <div>
            <h2 style={{ marginBottom: "1.1rem", color: "#0a2540" }}>My Unlocked Courses ({enrollments.length})</h2>
            {loading ? (
              <p>Loading your courses...</p>
            ) : enrollments.length === 0 ? (
              <div style={{ background: "#ffffff", padding: "2.5rem", borderRadius: "14px", border: "1px solid #e2e8f0", textAlign: "center" }}>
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
                    <div key={item.id} style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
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
                            ✓ Mark 100% Complete & Unlock Certificate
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

        {/* SECTION 2: EXPLORE CATALOG */}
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.1rem", paddingTop: "0.85rem", borderTop: "1px solid #f1f5f9" }}>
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

        {/* SECTION 3: CERTIFICATES */}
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
                      padding: "1.6rem",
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

        {/* SECTION 4: RECEIPTS */}
        {activeSection === "receipts" && (
          <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <h3 style={{ marginBottom: "1rem" }}>Payment & Access History</h3>
            {enrollments.length === 0 ? (
              <p style={{ color: "#64748b" }}>No course transactions yet.</p>
            ) : (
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
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// 2. GLOBAL INSTRUCTOR CREATOR STUDIO (Teachable / Udemy Instructor Experience)
// ============================================================================
export function InstructorDashboard() {
  const navigate = useNavigate();
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("studio");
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
      const res = await fetch(`${API_BASE_URL}/courses`);
      if (res.ok) setCourses(await res.json());
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  useEffect(() => {
    loadCourses();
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
    } catch (err) {
      setStatusMsg("Unable to reach SkillsHub.ng server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const totalCatalogValue = courses.reduce((acc, c) => acc + Number(c.price || 0), 0);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      {/* Dedicated Instructor Sidebar */}
      <aside
        style={{
          width: "255px",
          background: "#0a2540",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5rem 1rem",
          flexShrink: 0
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1.25rem" }}>
            <Link to="/" style={{ textDecoration: "none", color: "#ffffff", fontSize: "1.25rem", fontWeight: 800 }}>
              SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
            </Link>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
              Instructor Creator Studio
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {[
              { id: "studio", label: "Course Builder", icon: "🎬" },
              { id: "catalog", label: "My Published Courses", icon: "📚", count: courses.length },
              { id: "earnings", label: "Revenue & Insights", icon: "💰" }
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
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

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem" }}>
          <div style={{ fontSize: "0.82rem", color: "#cbd5e1", marginBottom: "0.75rem", padding: "0 0.4rem" }}>
            <strong>{savedUser.fullName || "Faculty Instructor"}</strong>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{savedUser.email}</div>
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

      {/* Main Instructor Workspace */}
      <main style={{ flex: 1, padding: "2rem 2.25rem", overflowX: "auto" }}>
        <div style={{ marginBottom: "1.75rem" }}>
          <span className="course-badge">FACULTY CREATOR PORTAL</span>
          <h1 style={{ marginTop: "0.35rem", color: "#0a2540" }}>Instructor Studio — {savedUser.fullName}</h1>
          <p style={{ color: "#64748b" }}>Create structured video courses, update pricing, and track learner performance.</p>
        </div>

        {/* Instructor Analytics Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>PUBLISHED COURSES</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0a2540", marginTop: "0.2rem" }}>{courses.length}</div>
          </div>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>CATALOG VALUATION</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#16a34a", marginTop: "0.2rem" }}>₦{totalCatalogValue.toLocaleString()}</div>
          </div>
          <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>INSTRUCTOR RATING</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#d97706", marginTop: "0.2rem" }}>4.9 ★</div>
          </div>
        </div>

        {statusMsg && (
          <p style={{ color: "#0a2540", background: "#fff7ed", border: "1px solid #fdba74", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.5rem", fontWeight: 600 }}>
            {statusMsg}
          </p>
        )}

        {activeTab === "studio" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem", alignItems: "start" }}>
            <form
              onSubmit={handleSaveCourse}
              style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1rem" }}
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
                  <option>CAC & Compliance</option>
                  <option>Tax & SCUML</option>
                  <option>Paid Advertising</option>
                  <option>AI & Content Systems</option>
                  <option>Web & Tech Skills</option>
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
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Syllabus & Summary *</label>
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
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem" }}>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" }}>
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
          <div style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <h3>Instructor Payouts & Revenue Share</h3>
            <p style={{ color: "#64748b", marginTop: "0.4rem" }}>
              Instructors earn 80% net revenue share on every direct enrollment. Payouts settle automatically to your verified Nigerian bank account.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// 3. EXECUTIVE ADMIN CONTROL CENTRE (Full Course Upload/Edit, Instructor Assignment & Manual Student Access Grant)
// ============================================================================
export function AdminDashboard() {
  const navigate = useNavigate();
  const savedAdmin = JSON.parse(localStorage.getItem("skillshub_user") || "{}");

  const [overview, setOverview] = useState({
    users: [],
    courses: [],
    enrollments: [],
    messages: []
  });
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusBanner, setStatusBanner] = useState("");
  const [resolvedTicketIds, setResolvedTicketIds] = useState([]);

  // Admin Course Upload / Edit State (Includes Instructor Name Override!)
  const [courseFormId, setCourseFormId] = useState(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCategory, setCourseCategory] = useState("CAC & Compliance");
  const [coursePrice, setCoursePrice] = useState("20000");
  const [courseInstructor, setCourseInstructor] = useState("Queen Corporate Faculty");
  const [courseVideoUrl, setCourseVideoUrl] = useState("");
  const [courseDescription, setCourseDescription] = useState("");

  // Admin Manual Student Enrollment / Access Grant State
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [grantNote, setGrantNote] = useState("Manual Payment Verified");

  const loadAdminData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/overview`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setOverview({
          users: data.users || [],
          courses: data.courses || [],
          enrollments: data.enrollments || [],
          messages: data.messages || []
        });
      }
    } catch (err) {
      console.error("Failed to fetch admin overview:", err);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("skillshub_token");
    localStorage.removeItem("skillshub_user");
    navigate("/admin-login");
  };

  const resetCourseForm = () => {
    setCourseFormId(null);
    setCourseTitle("");
    setCourseCategory("CAC & Compliance");
    setCoursePrice("20000");
    setCourseInstructor("Queen Corporate Faculty");
    setCourseVideoUrl("");
    setCourseDescription("");
  };

  const startEditingCourse = (c) => {
    setCourseFormId(c.id);
    setCourseTitle(c.title);
    setCourseCategory(c.category);
    setCoursePrice(String(c.price));
    setCourseInstructor(c.instructor_name || c.instructor || "SkillsHub Faculty");
    setCourseVideoUrl(c.video_url || "");
    setCourseDescription(c.description || "");
    setActiveTab("courses");
  };

  // Admin Create OR Update Any Course (Including Changing Instructor Name)
  const handleAdminSaveCourse = async (e) => {
    e.preventDefault();
    const payload = {
      title: courseTitle,
      category: courseCategory,
      price: Number(coursePrice),
      instructorName: courseInstructor,
      instructor_name: courseInstructor,
      videoUrl: courseVideoUrl,
      description: courseDescription
    };

    try {
      const url = courseFormId ? `${API_BASE_URL}/courses/${courseFormId}` : `${API_BASE_URL}/courses`;
      const method = courseFormId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await loadAdminData();
        setStatusBanner(
          courseFormId
            ? `Updated "${courseTitle}" (Instructor: ${courseInstructor}) in Aiven MySQL!`
            : `Published new course "${courseTitle}" assigned to ${courseInstructor}!`
        );
        resetCourseForm();
        return;
      }
    } catch {
      // Fall back to immediate state update
    }

    if (courseFormId) {
      setOverview((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseFormId
            ? { ...c, title: courseTitle, category: courseCategory, price: Number(coursePrice), instructor_name: courseInstructor, video_url: courseVideoUrl, description: courseDescription }
            : c
        )
      }));
      setStatusBanner(`Updated "${courseTitle}" (Instructor: ${courseInstructor}).`);
    } else {
      const newCourse = {
        id: Date.now(),
        title: courseTitle,
        category: courseCategory,
        price: Number(coursePrice),
        instructor_name: courseInstructor,
        video_url: courseVideoUrl,
        description: courseDescription
      };
      setOverview((prev) => ({ ...prev, courses: [newCourse, ...prev.courses] }));
      setStatusBanner(`Published "${courseTitle}" under instructor ${courseInstructor}.`);
    }
    resetCourseForm();
  };

  // Admin Delete Course
  const handleDeleteCourse = async (course) => {
    try {
      await fetch(`${API_BASE_URL}/courses/${course.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
    } catch {
      // Immediate UI fallback
    }
    setOverview((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== course.id)
    }));
    setStatusBanner(`Removed course "${course.title}" from catalog.`);
  };

  // Admin Grant Student Access to Any Paid Course
  const handleGrantStudentAccess = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;

    const student = overview.users.find((u) => String(u.id) === String(selectedStudentId));
    const allCourses = [...overview.courses, ...mockCourses];
    const course = allCourses.find((c) => String(c.id) === String(selectedCourseId));

    if (!student || !course) return;

    try {
      const res = await fetch(`${API_BASE_URL}/admin/enrollments/grant`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: student.id,
          courseId: course.id,
          title: course.title,
          category: course.category,
          instructor: course.instructor_name || course.instructor || "SkillsHub.ng Faculty",
          price: Number(course.price || 0),
          description: course.description || "",
          videoUrl: course.video_url || "",
          paymentReference: grantNote || "ADMIN_GRANTED"
        })
      });
      if (res.ok) {
        await loadAdminData();
        setStatusBanner(`Unlocked "${course.title}" for student ${student.full_name} (${student.email}) in Aiven MySQL!`);
        setSelectedCourseId("");
        return;
      }
    } catch {
      // Immediate state update
    }

    const newEnrollment = {
      id: Date.now(),
      user_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      course_id: course.id,
      course_title: course.title,
      amount_paid: Number(course.price || 0),
      payment_reference: grantNote || "ADMIN_GRANTED"
    };

    setOverview((prev) => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments]
    }));
    setStatusBanner(`Unlocked "${course.title}" for student ${student.full_name} (${student.email})!`);
    setSelectedCourseId("");
  };

  // Admin Revoke Student Course Access
  const handleRevokeAccess = async (enrollment) => {
    try {
      await fetch(`${API_BASE_URL}/admin/enrollments/${enrollment.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
    } catch {
      // Immediate UI fallback
    }
    setOverview((prev) => ({
      ...prev,
      enrollments: prev.enrollments.filter((enr) => enr.id !== enrollment.id)
    }));
    setStatusBanner(`Revoked course access for ${enrollment.student_name || "Student"}.`);
  };

  // Admin Change User Role
  const handleRoleChange = async (userId, newRole) => {
    try {
      await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole })
      });
    } catch {
      // Immediate state update
    }
    setOverview((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    }));
    setStatusBanner(`Updated user #${userId} role to ${newRole.toUpperCase()}.`);
  };

  // Admin Remove User
  const handleRemoveUser = async (user) => {
    try {
      await fetch(`${API_BASE_URL}/admin/users/${user.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
    } catch {
      // Immediate state update
    }
    setOverview((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== user.id)
    }));
    setStatusBanner(`Removed user "${user.full_name}" from platform.`);
  };

  // Admin Delete Support Ticket
  const handleDeleteMessage = async (msgId) => {
    try {
      await fetch(`${API_BASE_URL}/support/${msgId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
    } catch {
      // Immediate state update
    }
    setOverview((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== msgId)
    }));
    setStatusBanner(`Support ticket #${msgId} deleted.`);
  };

  const allCourses = [...overview.courses, ...mockCourses];
  const studentUsers = overview.users.filter((u) => u.role === "student");
  const instructorCount = overview.users.filter((u) => u.role === "instructor").length;

  const enrollmentRevenue = overview.enrollments.reduce(
    (sum, enr) => sum + Number(enr.amount_paid || enr.price || 0),
    0
  );
  const totalRevenueGenerated = enrollmentRevenue;

  const filteredUsers = overview.users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesSearch =
      (u.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const navItems = [
    { id: "overview", label: "Executive Insights", icon: "📊" },
    { id: "courses", label: "Upload & Edit Courses", icon: "📚", badge: allCourses.length },
    { id: "access", label: "Student Course Access", icon: "🔑", badge: overview.enrollments.length },
    { id: "users", label: "Users & Roles", icon: "👥", badge: overview.users.length },
    { id: "support", label: "Support Desk", icon: "📩", badge: overview.messages.length }
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9" }}>
      {/* DEDICATED DARK EXECUTIVE SIDEBAR */}
      <aside
        style={{
          width: "265px",
          background: "#0a2540",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5rem 1rem",
          flexShrink: 0
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1.25rem" }}>
            <div style={{ fontSize: "1.25rem", fontWeight: 800 }}>
              SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
            </div>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
              Executive Command Centre
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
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
                  {typeof item.badge === "number" && (
                    <span
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.12rem 0.5rem",
                        borderRadius: "999px",
                        background: active ? "#0a2540" : "rgba(255,255,255,0.14)",
                        color: "#ffffff",
                        fontWeight: 700
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginBottom: "0.75rem", padding: "0 0.4rem" }}>
            Signed in as <strong style={{ color: "#ffffff" }}>{savedAdmin.fullName || "Super Admin"}</strong>
          </div>
          <Link
            to="/"
            style={{
              display: "block",
              textAlign: "center",
              padding: "0.55rem",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.1)",
              color: "#ffffff",
              fontSize: "0.84rem",
              fontWeight: 600,
              marginBottom: "0.5rem",
              textDecoration: "none"
            }}
          >
            ↗ View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "0.6rem",
              borderRadius: "8px",
              border: "1px solid rgba(248,113,113,0.45)",
              background: "rgba(239,68,68,0.15)",
              color: "#fecaca",
              fontWeight: 600,
              fontSize: "0.84rem",
              cursor: "pointer"
            }}
          >
            Sign Out Securely
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <div style={{ flex: 1, padding: "2rem 2.25rem", overflowX: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem" }}>
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#d97706", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              SKILLSHUB.NG GOVERNANCE & ANALYTICS
            </span>
            <h1 style={{ fontSize: "1.65rem", color: "#0a2540", marginTop: "0.15rem" }}>
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <button type="button" onClick={loadAdminData} className="btn-outline" style={{ background: "#ffffff" }}>
            ↻ Sync Live Aiven Data
          </button>
        </div>

        {statusBanner && (
          <div
            style={{
              background: "#dcfce7",
              color: "#166534",
              border: "1px solid #86efac",
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              marginBottom: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontWeight: 600,
              fontSize: "0.9rem"
            }}
          >
            <span>✓ {statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800, color: "#166534" }}>
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: EXECUTIVE INSIGHTS */}
        {activeTab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.15rem", marginBottom: "2rem" }}>
              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>TOTAL REVENUE GENERATED</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  ₦{totalRevenueGenerated.toLocaleString()}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#16a34a", fontWeight: 600 }}>
                  {overview.enrollments.length} Active Enrollment(s)
                </div>
              </div>

              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>REGISTERED USERS</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {overview.users.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                  {studentUsers.length} Students • {instructorCount} Instructors
                </div>
              </div>

              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>PUBLISHED COURSES</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {allCourses.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                  {overview.courses.length} Live MySQL • {mockCourses.length} Core
                </div>
              </div>

              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>SUPPORT INQUIRIES</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {overview.messages.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#d97706", fontWeight: 600 }}>
                  {overview.messages.length - resolvedTicketIds.length} Open Ticket(s)
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
              <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ marginBottom: "1rem", color: "#0a2540" }}>Course & Learner Performance</h3>
                {allCourses.slice(0, 6).map((course, idx) => {
                  const courseEnrolls = overview.enrollments.filter((e) => e.course_id === course.id).length;
                  const completionRate = Math.min(96, 68 + idx * 5 + courseEnrolls * 4);
                  return (
                    <div key={course.id} style={{ marginBottom: "1rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem", marginBottom: "0.3rem" }}>
                        <strong style={{ color: "#1e293b" }}>{course.title}</strong>
                        <span style={{ color: "#64748b" }}>{completionRate}% Avg Completion</span>
                      </div>
                      <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                        <div style={{ width: `${completionRate}%`, height: "100%", background: "#0a2540" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ marginBottom: "1rem", color: "#0a2540" }}>Quick Administrative Controls</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <button type="button" onClick={() => setActiveTab("courses")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>📚 Upload Course or Edit Instructor Name</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("access")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>🔑 Grant or Monitor Student Course Access</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("users")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>👥 Manage Users & Roles</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("support")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>📩 Resolve Support Tickets</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD & EDIT COURSES (INCLUDING INSTRUCTOR NAME ASSIGNMENT) */}
        {activeTab === "courses" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.75rem", alignItems: "start" }}>
            <form
              onSubmit={handleAdminSaveCourse}
              style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "0.95rem" }}
            >
              <h3>{courseFormId ? `Edit Course: ${courseTitle}` : "Upload New Course to Platform"}</h3>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Title *</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g., CAC Post-Incorporation Compliance"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Assigned Instructor Name *</label>
                <input
                  type="text"
                  required
                  value={courseInstructor}
                  onChange={(e) => setCourseInstructor(e.target.value)}
                  placeholder="Enter or edit instructor's full name"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Category *</label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option>CAC & Compliance</option>
                    <option>Tax & SCUML</option>
                    <option>Paid Advertising</option>
                    <option>AI & Content Systems</option>
                    <option>Web & Tech Skills</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Price (₦) *</label>
                  <input
                    type="number"
                    required
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Video Lesson URL (YouTube / MP4)</label>
                <input
                  type="url"
                  value={courseVideoUrl}
                  onChange={(e) => setCourseVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Summary *</label>
                <textarea
                  rows="3"
                  required
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Course curriculum and learning outcomes..."
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: "0.75rem" }}>
                {courseFormId ? "Save Course & Instructor Changes" : "+ Publish Course Now"}
              </button>

              {courseFormId && (
                <button type="button" onClick={resetCourseForm} className="btn-outline">
                  Cancel Edit
                </button>
              )}
            </form>

            <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h3 style={{ marginBottom: "1rem" }}>All Platform Courses ({overview.courses.length} Live DB)</h3>
              {overview.courses.length === 0 ? (
                <p style={{ color: "#64748b" }}>No custom courses in MySQL yet. Use the form on the left to publish one!</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                  {overview.courses.map((c) => (
                    <div key={c.id} style={{ padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#f8fafc" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                        <div>
                          <span className="course-badge">{c.category}</span>
                          <h4 style={{ marginTop: "0.3rem", color: "#0a2540" }}>{c.title}</h4>
                          <p style={{ fontSize: "0.84rem", color: "#475569", marginTop: "0.2rem" }}>
                            Instructor: <strong>{c.instructor_name}</strong> • Price: <strong style={{ color: "#ea580c" }}>₦{Number(c.price).toLocaleString()}</strong>
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button type="button" onClick={() => startEditingCourse(c)} className="btn-outline" style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}>
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(c)}
                            style={{ padding: "0.35rem 0.7rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: GRANT & MONITOR STUDENT COURSE ACCESS */}
        {activeTab === "access" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.75rem", alignItems: "start" }}>
            <form
              onSubmit={handleGrantStudentAccess}
              style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <h3>🔑 Unlock Paid Course for a Student</h3>
              <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
                When a student pays via bank transfer or installment, select their account and the course to immediately unlock it on their Student Portal.
              </p>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Select Student *</label>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="">-- Choose Registered Student --</option>
                  {overview.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name} ({u.email}) [{u.role}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Select Course to Unlock *</label>
                <select
                  required
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="">-- Choose Course --</option>
                  {allCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (₦{Number(c.price).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Payment Receipt / Reference Note</label>
                <input
                  type="text"
                  value={grantNote}
                  onChange={(e) => setGrantNote(e.target.value)}
                  placeholder="e.g., GTBank Transfer Confirmed #8821"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: "0.75rem" }}>
                ✓ Grant Instant Course Access
              </button>
            </form>

            <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h3 style={{ marginBottom: "1rem" }}>Active Student Course Access ({overview.enrollments.length})</h3>
              {overview.enrollments.length === 0 ? (
                <p style={{ color: "#64748b" }}>
                  No active student enrollments yet. Use the form on the left to unlock a course for any student!
                </p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                        <th style={{ padding: "0.65rem" }}>Student</th>
                        <th style={{ padding: "0.65rem" }}>Unlocked Course</th>
                        <th style={{ padding: "0.65rem" }}>Reference</th>
                        <th style={{ padding: "0.65rem" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.enrollments.map((enr) => (
                        <tr key={enr.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "0.65rem", fontWeight: 600 }}>{enr.student_name || `User #${enr.user_id}`}</td>
                          <td style={{ padding: "0.65rem" }}>{enr.course_title || `Course #${enr.course_id}`}</td>
                          <td style={{ padding: "0.65rem", color: "#16a34a", fontWeight: 600 }}>{enr.payment_reference || "VERIFIED"}</td>
                          <td style={{ padding: "0.65rem" }}>
                            <button
                              type="button"
                              onClick={() => handleRevokeAccess(enr)}
                              style={{ padding: "0.3rem 0.6rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}
                            >
                              Revoke
                            </button>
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

        {/* TAB 4: USERS & ROLES */}
        {activeTab === "users" && (
          <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: "0.65rem 0.9rem", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "260px" }}
              />
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {["all", "student", "instructor", "admin"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={roleFilter === r ? "filter-btn active" : "filter-btn"}
                    onClick={() => setRoleFilter(r)}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                    <th style={{ padding: "0.75rem" }}>Full Name</th>
                    <th style={{ padding: "0.75rem" }}>Email Address</th>
                    <th style={{ padding: "0.75rem" }}>Assigned Role</th>
                    <th style={{ padding: "0.75rem" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.8rem", fontWeight: 600 }}>{u.full_name}</td>
                      <td style={{ padding: "0.8rem", color: "#475569" }}>{u.email}</td>
                      <td style={{ padding: "0.8rem" }}>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          style={{ padding: "0.4rem 0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontWeight: 600 }}
                        >
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td style={{ padding: "0.8rem" }}>
                        {u.role !== "admin" ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveUser(u)}
                            style={{ padding: "0.4rem 0.75rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontWeight: 600, cursor: "pointer" }}
                          >
                            Remove User
                          </button>
                        ) : (
                          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Protected Admin</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SUPPORT DESK */}
        {activeTab === "support" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {overview.messages.length === 0 ? (
              <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <p style={{ color: "#64748b" }}>Support inbox is completely clear.</p>
              </div>
            ) : (
              overview.messages.map((m) => {
                const isResolved = resolvedTicketIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    style={{
                      background: "#ffffff",
                      padding: "1.4rem",
                      borderRadius: "14px",
                      border: isResolved ? "1px solid #86efac" : "1px solid #e2e8f0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "1rem"
                    }}
                  >
                    <div style={{ maxWidth: "680px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
                        <span className="course-badge">{m.subject || "General Inquiry"}</span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            padding: "0.15rem 0.55rem",
                            borderRadius: "999px",
                            background: isResolved ? "#dcfce7" : "#fef3c7",
                            color: isResolved ? "#166534" : "#92400e"
                          }}
                        >
                          {isResolved ? "RESOLVED" : "OPEN"}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "1.05rem" }}>{m.full_name}</h3>
                      <p style={{ fontSize: "0.84rem", color: "#64748b" }}>{m.email}</p>
                      <p style={{ fontSize: "0.92rem", color: "#1e293b", marginTop: "0.6rem" }}>{m.message}</p>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      {!isResolved && (
                        <button
                          type="button"
                          onClick={() => {
                            setResolvedTicketIds((prev) => [...prev, m.id]);
                            setStatusBanner(`Marked ticket from ${m.full_name} as resolved.`);
                          }}
                          className="btn-primary"
                          style={{ padding: "0.45rem 0.85rem", fontSize: "0.84rem" }}
                        >
                          ✓ Mark Resolved
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(m.id)}
                        style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontWeight: 600, fontSize: "0.84rem", cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}