import { useState } from "react";
import { mockCourses } from "../data/mockCourses";

export default function Dashboard() {
  const [activeRole, setActiveRole] = useState("student");
  const [completedLessons, setCompletedLessons] = useState([101]);

  const toggleLesson = (lessonId) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <div>
          <h1>SkillsHub.ng Workspace</h1>
          <p style={{ color: "#64748b" }}>Manage your learning, courses, and platform operations.</p>
        </div>

        <div className="category-filters">
          <button
            className={activeRole === "student" ? "filter-btn active" : "filter-btn"}
            onClick={() => setActiveRole("student")}
          >
            Student View
          </button>
          <button
            className={activeRole === "instructor" ? "filter-btn active" : "filter-btn"}
            onClick={() => setActiveRole("instructor")}
          >
            Instructor View
          </button>
          <button
            className={activeRole === "admin" ? "filter-btn active" : "filter-btn"}
            onClick={() => setActiveRole("admin")}
          >
            Admin View
          </button>
        </div>
      </div>

      {activeRole === "student" && (
        <section>
          <h2 style={{ marginBottom: "1rem" }}>My Enrolled Courses & Progress</h2>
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
        </section>
      )}

      {activeRole === "instructor" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2>Instructor Course Manager</h2>
            <button className="btn-primary" onClick={() => alert("Course creation form will connect to MySQL next week!")}>
              + Create New Course
            </button>
          </div>
          <div className="course-grid">
            {mockCourses.slice(0, 3).map((course) => (
              <div key={course.id} className="course-card" style={{ padding: "1.25rem" }}>
                <span className="course-badge">{course.category}</span>
                <h3>{course.title}</h3>
                <p style={{ color: "#64748b", margin: "0.5rem 0 1rem" }}>{course.lessons.length} Lessons • ₦{course.price.toLocaleString()}</p>
                <button className="btn-outline">Manage Lessons</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeRole === "admin" && (
        <section>
          <h2 style={{ marginBottom: "1rem" }}>Platform Overview (Administrator)</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <p style={{ color: "#64748b" }}>Total Courses</p>
              <h2>{mockCourses.length}</h2>
            </div>
            <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <p style={{ color: "#64748b" }}>Registered Learners</p>
              <h2>128</h2>
            </div>
            <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <p style={{ color: "#64748b" }}>Total Revenue</p>
              <h2>₦1,450,000</h2>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}