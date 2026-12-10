import { useParams, useNavigate, Link } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const course = mockCourses.find((item) => String(item.id) === String(id));

  if (!course) {
    return (
      <main className="container" style={{ padding: "4rem 1.25rem", textAlign: "center", minHeight: "70vh" }}>
        <h2>Course Not Found</h2>
        <p style={{ color: "#64748b", margin: "0.75rem 0 1.5rem" }}>
          The course you are looking for may have moved or been updated.
        </p>
        <Link to="/courses" className="btn-primary">
          Back to All Courses
        </Link>
      </main>
    );
  }

  const handleEnroll = () => {
    const token = localStorage.getItem("skillshub_token");
    if (!token) {
      navigate("/login");
      return;
    }
    // Redirect straight to the NGN Payment Checkout page
    navigate(`/checkout/${course.id}`);
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.5rem 0", textAlign: "left" }}>
        <div className="container">
          <span className="hero-pill">{course.category}</span>
          <h1 style={{ margin: "0.85rem 0", maxWidth: "820px" }}>{course.title}</h1>
          <p style={{ margin: "0 0 1.25rem", maxWidth: "700px" }}>{course.description}</p>
          <p style={{ color: "#fed7aa", fontWeight: 600 }}>
            Lead Instructor: {course.instructor}
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3rem 1.25rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", alignItems: "start" }}>
        <div style={{ background: "#fff", padding: "2rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
          <h2 style={{ marginBottom: "1rem" }}>What You Will Master</h2>
          <ul style={{ paddingLeft: "1.25rem", color: "#334155", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            <li>Step-by-step HD video lessons tailored for Nigerian founders and professionals</li>
            <li>Downloadable checklists, compliance templates, and practical frameworks</li>
            <li>Direct Q&A support and lifetime access inside your SkillsHub.ng Student Portal</li>
            <li>Certificate of Completion upon finishing all modules</li>
          </ul>
        </div>

        <div style={{ background: "#fff", padding: "2rem", borderRadius: "14px", border: "2px solid #f97316", boxShadow: "0 14px 30px rgba(10, 37, 64, 0.08)" }}>
          <img
            src={course.thumbnail}
            alt={course.title}
            style={{ width: "100%", height: "190px", objectFit: "cover", borderRadius: "10px", marginBottom: "1.25rem" }}
          />
          <p style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>FULL COURSE & VIDEO ACCESS</p>
          <h2 style={{ fontSize: "2rem", color: "#ea580c", margin: "0.25rem 0 1rem" }}>
            ₦{course.price.toLocaleString()}
          </h2>

          <button
            type="button"
            onClick={handleEnroll}
            className="btn-gold"
            style={{ width: "100%", padding: "0.9rem", fontSize: "1rem" }}
          >
            Enroll Now & Proceed to Payment →
          </button>

          <Link
            to="/courses"
            className="btn-outline"
            style={{ display: "block", marginTop: "0.75rem", width: "100%" }}
          >
            ← Back to Catalogue
          </Link>
        </div>
      </section>
    </main>
  );
}