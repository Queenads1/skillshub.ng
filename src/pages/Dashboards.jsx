import { useState } from "react";
import { mockCourses } from "../data/mockCourses";

export function StudentDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");
  const [completedLessons, setCompletedLessons] = useState([101]);

  const toggleLesson = (lessonId) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "70vh" }}>
      <span className="course-badge">STUDENT LEARNING PORTAL</span>
      <h1 style={{ marginTop: "0.4rem" }}>Welcome, {savedUser.fullName || "Learner"}</h1>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>Track your enrolled courses and lesson completion.</p>

      <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h3>{mockCourses[0].title}</h3>
        <p style={{ color: "#64748b", marginBottom: "1rem" }}>
          Progress: {Math.round((completedLessons.length / mockCourses[0].lessons.length) * 100)}% Completed
        </p>

        {mockCourses[0].lessons.map((lesson) => (
          <label
            key={lesson.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem",
              borderTop: "1px solid #f1f5f9",
              cursor: "pointer"
            }}
          >
            <input
              type="checkbox"
              checked={completedLessons.includes(lesson.id)}
              onChange={() => toggleLesson(lesson.id)}
            />
            <span>{lesson.title} ({lesson.duration})</span>
          </label>
        ))}
      </div>
    </main>
  );
}

export function InstructorDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "70vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <div>
          <span className="course-badge">INSTRUCTOR STUDIO</span>
          <h1 style={{ marginTop: "0.4rem" }}>Welcome, {savedUser.fullName || "Instructor"}</h1>
          <p style={{ color: "#64748b" }}>Create courses, upload lessons, and manage your students.</p>
        </div>
        <button className="btn-primary" onClick={() => alert("Course creation form will connect to MySQL next week!")}>
          + Create New Course
        </button>
      </div>

      <div className="course-grid">
        {mockCourses.slice(0, 4).map((course) => (
          <div key={course.id} className="course-card" style={{ padding: "1.25rem" }}>
            <span className="course-badge">{course.category}</span>
            <h3>{course.title}</h3>
            <p style={{ color: "#64748b", margin: "0.5rem 0 1rem" }}>
              {course.lessons.length} Lessons • ₦{course.price.toLocaleString()}
            </p>
            <button className="btn-outline">Manage Lessons</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export function AdminDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "{}");

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "70vh" }}>
      <span className="course-badge">ADMINISTRATOR CONTROL PANEL</span>
      <h1 style={{ marginTop: "0.4rem" }}>Welcome, {savedUser.fullName || "Admin"}</h1>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>Monitor platform revenue, users, and course approvals.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <p style={{ color: "#64748b" }}>Total Active Courses</p>
          <h2>{mockCourses.length}</h2>
        </div>
        <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <p style={{ color: "#64748b" }}>Registered Learners</p>
          <h2>128</h2>
        </div>
        <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <p style={{ color: "#64748b" }}>Total Platform Revenue</p>
          <h2>₦1,450,000</h2>
        </div>
      </div>
    </main>
  );
}