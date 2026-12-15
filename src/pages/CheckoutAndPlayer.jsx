import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

const API_BASE_URL = import.meta.env.vite_api_url || import.meta.env.vite_api_url || "https://skillshub-ng.onrender.com/api";

// Helper to convert standard YouTube watch URLs into embeddable URLs
function getEmbedVideoUrl(url) {
  if (!url) return "";
  if (url.includes("youtube.com/watch?v=")) {
    const videoId = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes("youtu.be/")) {
    const videoId = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return url;
}

// 1. PAYMENT CHECKOUT PAGE (/checkout/:id)
export function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [payerPhone, setPayerPhone] = useState("");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function resolveCourse() {
      const localFound = mockCourses.find((c) => String(c.id) === String(id));
      if (localFound) {
        setCourse(localFound);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/courses`);
        if (res.ok) {
          const dbCourses = await res.json();
          const dbFound = dbCourses.find((c) => String(c.id) === String(id));
          if (dbFound) {
            setCourse({
              id: dbFound.id,
              title: dbFound.title,
              category: dbFound.category,
              instructor: dbFound.instructor_name,
              price: Number(dbFound.price),
              description: dbFound.description,
              videoUrl: dbFound.video_url
            });
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    resolveCourse();
  }, [id]);

  const handleCompletePayment = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("skillshub_token");
    if (!token) {
      navigate("/login");
      return;
    }

    setProcessing(true);
    setErrorMsg("");

    // Generate transaction reference (ready to swap with live Paystack popup key anytime)
    const paymentReference = `SHUB-PAY-${Date.now()}`;

    try {
      const res = await fetch(`${API_BASE_URL}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          title: course.title,
          category: course.category,
          instructor: course.instructor,
          price: course.price,
          description: course.description,
          videoUrl: course.videoUrl || "",
          paymentReference
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Payment verification failed.");
        setProcessing(false);
        return;
      }

      navigate(`/learn/${data.courseId}`);
    } catch (err) {
      setErrorMsg("Cannot reach SkillsHub.ng payment server on Port 5000.");
    } finally {
      setProcessing(false);
    }
  };

  if (!course) {
    return (
      <main className="container" style={{ padding: "4rem 1.25rem", textAlign: "center" }}>
        <h2>Loading Checkout Details...</h2>
      </main>
    );
  }

  return (
    <main className="container" style={{ maxWidth: "780px", padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <span className="course-badge">SECURE NGN CHECKOUT</span>
      <h1 style={{ marginTop: "0.35rem", marginBottom: "0.5rem" }}>Complete Course Payment</h1>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>
        Instant access to your course video lessons & downloadable templates immediately after payment.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1.75rem" }}>
        {/* Order Summary Card */}
        <div style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
          <span className="course-badge">{course.category}</span>
          <h3 style={{ marginTop: "0.4rem" }}>{course.title}</h3>
          <p className="course-instructor">Instructor: {course.instructor}</p>
          <p style={{ fontSize: "0.9rem", color: "#475569", marginBottom: "1.25rem" }}>{course.description}</p>
          <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 600 }}>Total Due:</span>
            <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "#ea580c" }}>
              ₦{Number(course.price).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Payment Form */}
        <form
          onSubmit={handleCompletePayment}
          style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "2px solid #0a2540", display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <h3>Select Payment Method</h3>

          {errorMsg && (
            <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", fontSize: "0.88rem" }}>
              {errorMsg}
            </p>
          )}

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Payment Channel</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="card">Nigerian Debit / Verve / Mastercard (Paystack)</option>
              <option value="transfer">Instant Bank Transfer (NGN)</option>
              <option value="ussd">USSD (*737# / *901# / *919#)</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Phone Number (For SMS Receipt)</label>
            <input
              type="tel"
              required
              value={payerPhone}
              onChange={(e) => setPayerPhone(e.target.value)}
              placeholder="+234 803 000 0000"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={processing} className="btn-gold" style={{ padding: "0.9rem", fontSize: "1rem", marginTop: "0.5rem" }}>
            {processing ? "Verifying Payment..." : `Pay ₦${Number(course.price).toLocaleString()} & Unlock Video`}
          </button>

          <Link to={`/course/${course.id}`} className="btn-outline">
            Cancel & Go Back
          </Link>
        </form>
      </div>
    </main>
  );
}

// 2. PROTECTED VIDEO COURSE PLAYER (/learn/:courseId)
export function CoursePlayer() {
  const { courseId } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyAccess() {
      const token = localStorage.getItem("skillshub_token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/enrollments/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const list = await res.json();
          const match = list.find((item) => String(item.course_id) === String(courseId));
          setEnrollment(match || null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    verifyAccess();
  }, [courseId]);

  if (loading) {
    return (
      <main className="container" style={{ padding: "4rem 1.25rem", textAlign: "center" }}>
        <h2>Verifying Your Course Enrollment...</h2>
      </main>
    );
  }

  if (!enrollment) {
    return (
      <main className="container" style={{ padding: "4rem 1.25rem", textAlign: "center", minHeight: "70vh" }}>
        <div className="empty-state" style={{ maxWidth: "560px", margin: "0 auto" }}>
          <span className="course-badge">LOCKED CONTENT</span>
          <h2 style={{ marginTop: "0.5rem" }}>Payment Required to Access Video</h2>
          <p style={{ color: "#475569", margin: "0.75rem 0 1.5rem" }}>
            Only students who have paid and enrolled in this course can stream its video lessons.
          </p>
          <Link to="/courses" className="btn-primary">
            Browse & Enroll in Courses
          </Link>
        </div>
      </main>
    );
  }

  const embedUrl = getEmbedVideoUrl(enrollment.video_url);

  return (
    <main className="container" style={{ maxWidth: "960px", padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="course-badge">{enrollment.category} • PAID RECEIPT: {enrollment.payment_reference}</span>
          <h1 style={{ marginTop: "0.4rem" }}>{enrollment.title}</h1>
          <p style={{ color: "#64748b" }}>Instructor: {enrollment.instructor_name}</p>
        </div>
        <Link to="/student-dashboard" className="btn-outline">
          ← My Learning Portal
        </Link>
      </div>

      {/* Video Player Box */}
      <div style={{ background: "#061526", borderRadius: "16px", overflow: "hidden", border: "3px solid #f97316", boxShadow: "0 20px 40px rgba(10,37,64,0.25)" }}>
        {embedUrl ? (
          embedUrl.endsWith(".mp4") ? (
            <video controls style={{ width: "100%", maxHeight: "520px", display: "block" }}>
              <source src={embedUrl} type="video/mp4" />
            </video>
          ) : (
            <iframe
              src={embedUrl}
              title={enrollment.title}
              style={{ width: "100%", height: "500px", border: "none", display: "block" }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )
        ) : (
          <div style={{ padding: "4rem 2rem", textAlign: "center", color: "#fff" }}>
            <h3>Video Lesson Preparing</h3>
            <p style={{ color: "#cbd5e1", marginTop: "0.5rem" }}>
              Your instructor is uploading the HD video link for this module. Check back shortly!
            </p>
          </div>
        )}
      </div>

      <div style={{ background: "#fff", padding: "1.75rem", borderRadius: "14px", border: "1px solid #e2e8f0", marginTop: "1.75rem" }}>
        <h3>Lesson Overview & Notes</h3>
        <p style={{ color: "#334155", marginTop: "0.5rem" }}>{enrollment.description}</p>
      </div>
    </main>
  );
}