import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

const API_BASE_URL = import.meta.env.vite_api_url || import.meta.env.vite_api_url || "https://skillshub-ng.onrender.com/api";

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
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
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
        setStatusMsg(editingId ? "Course updated successfully in MySQL!" : "New course published with video access!");
        resetForm();
      }
    } catch (err) {
      setStatusMsg("Server connection error on Port 5000.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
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

// 3. EXECUTIVE ADMIN PORTAL
export function AdminDashboard() {
  const [overview, setOverview] = useState({ users: [], courses: [], messages: [] });
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    async function fetchAdminOverview() {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/overview`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          setOverview(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch admin overview:", err);
      }
    }
    fetchAdminOverview();
  }, []);

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <span className="course-badge">SKILLSHUB.NG EXECUTIVE ADMIN</span>
      <h1 style={{ marginTop: "0.35rem" }}>Platform Administration & Oversight</h1>
      <p style={{ color: "#64748b", marginBottom: "1.75rem" }}>
        Monitor registered learners, instructors, published courses, and support inquiries.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <div className="stat-card">
          <h2>{overview.users.length}</h2>
          <p>Registered Users</p>
        </div>
        <div className="stat-card">
          <h2>{mockCourses.length + overview.courses.length}</h2>
          <p>Total Available Courses</p>
        </div>
        <div className="stat-card">
          <h2>{overview.messages.length}</h2>
          <p>Support Inbox Messages</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        <button className={activeTab === "users" ? "filter-btn active" : "filter-btn"} onClick={() => setActiveTab("users")}>
          Users ({overview.users.length})
        </button>
        <button className={activeTab === "courses" ? "filter-btn active" : "filter-btn"} onClick={() => setActiveTab("courses")}>
          Published Courses ({overview.courses.length})
        </button>
        <button className={activeTab === "messages" ? "filter-btn active" : "filter-btn"} onClick={() => setActiveTab("messages")}>
          Support Messages ({overview.messages.length})
        </button>
      </div>

      {activeTab === "users" && (
        <div className="course-grid">
          {overview.users.map((u) => (
            <div key={u.id} style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <span className="course-badge">{u.role.toUpperCase()}</span>
              <h3>{u.full_name}</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>{u.email}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "courses" && (
        <div className="course-grid">
          {overview.courses.length === 0 ? (
            <p>No custom courses created in MySQL yet.</p>
          ) : (
            overview.courses.map((c) => (
              <div key={c.id} style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span className="course-badge">{c.category}</span>
                <h3>{c.title}</h3>
                <p style={{ fontSize: "0.88rem", color: "#475569" }}>By {c.instructor_name} • ₦{Number(c.price).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "messages" && (
        <div className="course-grid">
          {overview.messages.length === 0 ? (
            <p>No support messages submitted yet.</p>
          ) : (
            overview.messages.map((m) => (
              <div key={m.id} style={{ background: "#fff", padding: "1.35rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span className="course-badge">{m.subject}</span>
                <h3>{m.full_name}</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b" }}>{m.email}</p>
                <p style={{ fontSize: "0.9rem", marginTop: "0.4rem" }}>{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}