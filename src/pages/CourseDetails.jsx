import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = mockCourses.find((c) => c.id === Number(id));
  const [enrolled, setEnrolled] = useState(false);

  if (!course) {
    return (
      <div className="container" style={{ padding: "4rem 1rem", textAlign: "center" }}>
        <h2>Course Not Found</h2>
        <Link to="/" className="btn-primary" style={{ marginTop: "1rem" }}>
          Back to Courses
        </Link>
      </div>
    );
  }

  const handleEnroll = () => {
    setEnrolled(true);
    alert(`Payment confirmed for "${course.title}"! Redirecting to your learning dashboard...`);
    navigate("/dashboard");
  };

  return (
    <main className="container" style={{ padding: "3rem 1.25rem" }}>
      <Link to="/" style={{ color: "#059669", textDecoration: "none", fontWeight: 600 }}>
        ← Back to Course Catalogue
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", marginTop: "1.5rem" }}>
        <div>
          <span className="course-badge">{course.category}</span>
          <h1 style={{ fontSize: "2rem", margin: "0.5rem 0" }}>{course.title}</h1>
          <p style={{ color: "#64748b", marginBottom: "1rem" }}>
            Instructor: <strong>{course.instructor}</strong> • Duration: {course.duration} • Level: {course.level}
          </p>
          <p style={{ marginBottom: "2rem", fontSize: "1.05rem" }}>{course.description}</p>

          <h2 style={{ marginBottom: "1rem" }}>Course Curriculum</h2>
          <div style={{ background: "#fff", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            {course.lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                style={{
                  padding: "1rem 1.25rem",
                  borderBottom: index < course.lessons.length - 1 ? "1px solid #f1f5f9" : "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <strong>Lesson {index + 1}:</strong> {lesson.title}
                </div>
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: lesson.isFreePreview || enrolled ? "#059669" : "#94a3b8",
                    fontWeight: 600
                  }}
                >
                  {lesson.isFreePreview ? "Free Preview" : enrolled ? "Unlocked" : "🔒 Locked"} ({lesson.duration})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
            <img src={course.thumbnail} alt={course.title} style={{ width: "100%", height: "190px", objectFit: "cover" }} />
            <div style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "1rem" }}>
                ₦{course.price.toLocaleString()}
              </div>
              <button onClick={handleEnroll} className="btn-primary" style={{ width: "100%", textAlign: "center", padding: "0.85rem" }}>
                Enroll & Pay Now
              </button>
              <p style={{ fontSize: "0.85rem", color: "#64748b", marginTop: "0.85rem", textAlign: "center" }}>
                Instant lifetime access to all video lessons and downloadable materials.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}