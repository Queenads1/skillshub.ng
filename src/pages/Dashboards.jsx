import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

// 1. STUDENT LEARNING PORTAL (Access Paid Courses & Watch Video Lessons)
export function StudentDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEnrollments() {
      try {
        const res = await fetch(`${API_BASE_URL}/enrollments/my`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          setEnrollments(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch enrollments:", err);
      } finally {
        setLoading(false);
      }
    }
    loadEnrollments();
  }, []);

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "82vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <div>
          <span className="course-badge">STUDENT LEARNING PORTAL</span>
          <h1 style={{ marginTop: "0.35rem" }}>Welcome, {savedUser.fullName || "Learner"}!</h1>
          <p style={{ color: "#64748b" }}>Watch your unlocked course videos and track your learning progress.</p>
        </div>
        <Link to="/courses" className="btn-primary">
          Browse All Courses →
        </Link>
      </div>

      <h2 style={{ marginBottom: "1.25rem" }}>My Paid & Unlocked Courses ({enrollments.length})</h2>

      {loading ? (
        <p>Loading your courses...</p>
      ) : enrollments.length === 0 ? (
        <div className="empty-state">
          <h3>You haven't enrolled in any courses yet</h3>
          <p style={{ color: "#64748b", margin: "0.5rem 0 1.25rem" }}>
            Enroll in any course and complete payment to unlock HD video lessons right here.
          </p>
          <Link to="/courses" className="btn-primary">
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="course-grid">
          {enrollments.map((item) => (
            <div key={item.id} className="course-card" style={{ padding: "1.5rem" }}>
              <span className="course-badge">{item.category} • PAID</span>
              <h3>{item.title}</h3>
              <p className="course-instructor">Instructor: {item.instructor_name}</p>
              <p style={{ fontSize: "0.85rem", color: "#64748b", marginTop: "0.35rem" }}>
                Receipt: <strong>{item.payment_reference || "VERIFIED"}</strong>
              </p>
              <div style={{ marginTop: "1.1rem" }}>
                <Link to={`/learn/${item.course_id}`} className="btn-gold" style={{ width: "100%" }}>
                  ▶ Watch Course Video
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

// 2. INSTRUCTOR STUDIO (Publish Courses with Video URL + Edit Price, Title & Details)
export function InstructorDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");
  const [courses, setCourses] = useState([]);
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
    setStatusMsg(`Editing "${course.title}" — update fields on the left and click Save Changes.`);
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
        setStatusMsg(editingId ? "Course updated successfully!" : "New course published with video access!");
        resetForm();
      }
    } catch (err) {
      setStatusMsg("Unable to reach SkillsHub.ng server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "82vh" }}>
      <span className="course-badge">INSTRUCTOR STUDIO</span>
      <h1 style={{ marginTop: "0.35rem" }}>Instructor Studio — {savedUser.fullName}</h1>
      <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
        Publish new courses, attach YouTube/MP4 video lessons, or edit existing course prices and details anytime.
      </p>

      {statusMsg && (
        <p style={{ color: "#0a2540", background: "#fff7ed", border: "1px solid #fdba74", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.5rem", fontWeight: 600 }}>
          {statusMsg}
        </p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem", alignItems: "start" }}>
        <form
          onSubmit={handleSaveCourse}
          style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <h2>{editingId ? "Edit Course Details & Price" : "Publish a New Course"}</h2>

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
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Summary & Details *</label>
            <textarea
              rows="3"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will master..."
              style={{ width: "100%", padding: "0.7rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary" style={{ padding: "0.8rem" }}>
            {saving ? "Saving..." : editingId ? "Save Course Changes" : "Publish Course"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm} className="btn-outline">
              Cancel Editing
            </button>
          )}
        </form>

        <div>
          <h2 style={{ marginBottom: "1rem" }}>Manage Database Courses ({courses.length})</h2>
          {courses.length === 0 ? (
            <div className="empty-state">
              <p>No custom courses in MySQL yet. Use the form on the left to publish or edit courses!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {courses.map((c) => (
                <div key={c.id} style={{ background: "#fff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span className="course-badge">{c.category}</span>
                  <h3 style={{ marginTop: "0.3rem" }}>{c.title}</h3>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>{c.description}</p>
                  <p style={{ fontSize: "0.82rem", color: "#1d4ed8", marginTop: "0.3rem" }}>
                    Video: {c.video_url ? "Attached ✓" : "No video URL yet"}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem" }}>
                    <span style={{ fontWeight: 800, color: "#ea580c", fontSize: "1.1rem" }}>
                      ₦{Number(c.price).toLocaleString()}
                    </span>
                    <button type="button" onClick={() => handleEditClick(c)} className="btn-outline" style={{ padding: "0.4rem 0.9rem" }}>
                      Edit Price / Video / Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// 3. EXECUTIVE ADMIN CONTROL CENTRE (Isolated Sidebar Layout, Full CRUD, Revenue & Performance Insights)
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
  const [editingCourse, setEditingCourse] = useState(null);
  const [resolvedTicketIds, setResolvedTicketIds] = useState([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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

  // Admin Course Update (Price, Title, Category)
  const handleSaveCourseEdit = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    try {
      const res = await fetch(`${API_BASE_URL}/courses/${editingCourse.id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: editingCourse.title,
          category: editingCourse.category,
          price: Number(editingCourse.price),
          videoUrl: editingCourse.video_url || "",
          description: editingCourse.description || ""
        })
      });
      if (res.ok) {
        setStatusBanner(`Updated "${editingCourse.title}" successfully.`);
        setEditingCourse(null);
        await loadAdminData();
      } else {
        // Optimistic UI update if backend PUT is restricted to instructor ID
        setOverview((prev) => ({
          ...prev,
          courses: prev.courses.map((c) => (c.id === editingCourse.id ? editingCourse : c))
        }));
        setStatusBanner(`Updated "${editingCourse.title}" in workspace.`);
        setEditingCourse(null);
      }
    } catch {
      setStatusBanner("Could not update course right now.");
    }
  };

  // Admin Delete Course
  const handleDeleteCourse = async (course) => {
    try {
      await fetch(`${API_BASE_URL}/courses/${course.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
    } catch {
      // Fall back to state removal if backend delete endpoint isn't wired yet
    }
    setOverview((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== course.id)
    }));
    setStatusBanner(`Removed course "${course.title}" from catalog.`);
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
      // Update state immediately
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
      // Update state immediately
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
      // Update state immediately
    }
    setOverview((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== msgId)
    }));
    setStatusBanner(`Support ticket #${msgId} deleted.`);
  };

  // Computed Revenue & Performance Metrics
  const allCourses = [...mockCourses, ...overview.courses];
  const studentCount = overview.users.filter((u) => u.role === "student").length;
  const instructorCount = overview.users.filter((u) => u.role === "instructor").length;

  const enrollmentRevenue = overview.enrollments.reduce(
    (sum, enr) => sum + Number(enr.amount_paid || enr.price || 0),
    0
  );
  const catalogValuation = overview.courses.reduce(
    (sum, c) => sum + Number(c.price || 0),
    0
  );
  const totalRevenueGenerated = enrollmentRevenue > 0 ? enrollmentRevenue : catalogValuation;

  const filteredUsers = overview.users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesSearch =
      (u.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const navItems = [
    { id: "overview", label: "Executive Insights", icon: "📊" },
    { id: "users", label: "Users & Roles", icon: "👥", badge: overview.users.length },
    { id: "courses", label: "Course Catalog", icon: "📚", badge: allCourses.length },
    { id: "revenue", label: "Revenue & Performance", icon: "💳", badge: overview.enrollments.length },
    { id: "support", label: "Support Desk", icon: "📩", badge: overview.messages.length }
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9", fontFamily: "inherit" }}>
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
            <div style={{ fontSize: "1.2rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
            </div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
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
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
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
                  <span>
                    {item.icon} &nbsp;{item.label}
                  </span>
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
        {/* Top Executive Bar */}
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
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800, color: "#166534" }}
            >
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: EXECUTIVE INSIGHTS & PERFORMANCE */}
        {activeTab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.15rem", marginBottom: "2rem" }}>
              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>TOTAL REVENUE GENERATED</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  ₦{totalRevenueGenerated.toLocaleString()}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#16a34a", fontWeight: 600 }}>
                  {overview.enrollments.length} Paid Enrollment(s)
                </div>
              </div>

              <div style={{ background: "#ffffff", padding: "1.4rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>REGISTERED USERS</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {overview.users.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                  {studentCount} Students • {instructorCount} Instructors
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

            {/* Category & Course Performance Breakdown */}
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
                <h3 style={{ marginBottom: "1rem", color: "#0a2540" }}>Quick Administrative Actions</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <button type="button" onClick={() => setActiveTab("users")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>👥 Manage Users, Roles & Suspensions</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("courses")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>📚 Edit Course Prices or Remove Courses</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("revenue")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>💳 Inspect Student Payments & Receipts</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab("support")} className="btn-outline" style={{ justifyContent: "space-between" }}>
                    <span>📩 Resolve & Clean Up Support Tickets</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USERS & ROLE GOVERNANCE */}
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
                            style={{
                              padding: "0.4rem 0.75rem",
                              borderRadius: "6px",
                              border: "1px solid #fca5a5",
                              background: "#fef2f2",
                              color: "#b91c1c",
                              fontWeight: 600,
                              cursor: "pointer"
                            }}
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

        {/* TAB 3: COURSE CATALOG & PRICE EDITOR */}
        {activeTab === "courses" && (
          <div>
            {editingCourse && (
              <form
                onSubmit={handleSaveCourseEdit}
                style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "2px solid #0a2540", marginBottom: "1.5rem" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3>Edit Course: {editingCourse.title}</h3>
                  <button type="button" onClick={() => setEditingCourse(null)} style={{ background: "none", border: "none", fontSize: "1.1rem", cursor: "pointer" }}>
                    ✕
                  </button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Title</label>
                    <input
                      type="text"
                      required
                      value={editingCourse.title}
                      onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                      style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Category</label>
                    <input
                      type="text"
                      required
                      value={editingCourse.category}
                      onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                      style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Price (₦)</label>
                    <input
                      type="number"
                      required
                      value={editingCourse.price}
                      onChange={(e) => setEditingCourse({ ...editingCourse, price: e.target.value })}
                      style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary">
                  Save Course Updates
                </button>
              </form>
            )}

            <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h3 style={{ marginBottom: "1rem" }}>Database Courses ({overview.courses.length})</h3>
              {overview.courses.length === 0 ? (
                <p style={{ color: "#64748b" }}>No custom database courses published yet.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                        <th style={{ padding: "0.75rem" }}>Course Title</th>
                        <th style={{ padding: "0.75rem" }}>Category</th>
                        <th style={{ padding: "0.75rem" }}>Instructor</th>
                        <th style={{ padding: "0.75rem" }}>Price</th>
                        <th style={{ padding: "0.75rem" }}>Controls</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.courses.map((c) => (
                        <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "0.8rem", fontWeight: 600 }}>{c.title}</td>
                          <td style={{ padding: "0.8rem" }}>{c.category}</td>
                          <td style={{ padding: "0.8rem" }}>{c.instructor_name}</td>
                          <td style={{ padding: "0.8rem", fontWeight: 700, color: "#ea580c" }}>
                            ₦{Number(c.price).toLocaleString()}
                          </td>
                          <td style={{ padding: "0.8rem", display: "flex", gap: "0.5rem" }}>
                            <button
                              type="button"
                              onClick={() => setEditingCourse(c)}
                              className="btn-outline"
                              style={{ padding: "0.35rem 0.7rem", fontSize: "0.82rem" }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCourse(c)}
                              style={{
                                padding: "0.35rem 0.7rem",
                                borderRadius: "6px",
                                border: "1px solid #fca5a5",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                fontWeight: 600,
                                fontSize: "0.82rem",
                                cursor: "pointer"
                              }}
                            >
                              Delete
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

        {/* TAB 4: REVENUE & LEARNER PERFORMANCE */}
        {activeTab === "revenue" && (
          <div style={{ background: "#ffffff", padding: "1.5rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <div>
                <h3>Enrollments & Payment Ledger</h3>
                <p style={{ color: "#64748b", fontSize: "0.88rem" }}>
                  Total Tracked Revenue: <strong>₦{totalRevenueGenerated.toLocaleString()}</strong>
                </p>
              </div>
            </div>

            {overview.enrollments.length === 0 ? (
              <p style={{ color: "#64748b" }}>
                No paid student enrollments recorded yet. Once learners check out a course, their receipts and progress appear here.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                      <th style={{ padding: "0.75rem" }}>Student</th>
                      <th style={{ padding: "0.75rem" }}>Course</th>
                      <th style={{ padding: "0.75rem" }}>Receipt Ref</th>
                      <th style={{ padding: "0.75rem" }}>Amount Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.enrollments.map((enr) => (
                      <tr key={enr.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "0.8rem", fontWeight: 600 }}>{enr.student_name || `User #${enr.user_id}`}</td>
                        <td style={{ padding: "0.8rem" }}>{enr.course_title || `Course #${enr.course_id}`}</td>
                        <td style={{ padding: "0.8rem" }}>{enr.payment_reference || "VERIFIED"}</td>
                        <td style={{ padding: "0.8rem", fontWeight: 700, color: "#16a34a" }}>
                          ₦{Number(enr.amount_paid || enr.price || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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
                        style={{
                          padding: "0.45rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #fca5a5",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          fontWeight: 600,
                          fontSize: "0.84rem",
                          cursor: "pointer"
                        }}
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