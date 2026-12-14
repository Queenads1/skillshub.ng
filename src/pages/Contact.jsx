import { useState } from "react";
import { API_BASE_URL } from "../api";

export default function Contact() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Course Enrollment Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, subject, message })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Could not send support message.");
        setLoading(false);
        return;
      }

      setSubmitted(true);
    } catch (err) {
      alert("Cannot reach SkillsHub.ng backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.25rem 0" }}>
        <div className="container">
          <h1>Support & Contact Desk</h1>
          <p>
            Need help choosing a course, accessing your portal, or requesting corporate group training?
            Our team responds within 24 hours.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem", maxWidth: "720px" }}>
        {submitted ? (
          <div style={{ background: "#fff", padding: "2.5rem", borderRadius: "14px", border: "1px solid #cbd5e1", textAlign: "center" }}>
            <span className="course-badge">MESSAGE SAVED TO DATABASE</span>
            <h2 style={{ marginTop: "0.5rem", marginBottom: "0.75rem" }}>Thank You for Reaching Out!</h2>
            <p style={{ color: "#475569", marginBottom: "1.5rem" }}>
              We have logged your message for <strong>{subject}</strong> and will reply to <strong>{email}</strong> shortly.
            </p>
            <button
              className="btn-primary"
              onClick={() => {
                setSubmitted(false);
                setMessage("");
              }}
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{ background: "#fff", padding: "2.25rem", borderRadius: "14px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1.1rem" }}
          >
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Chidinma Okeke"
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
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
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              >
                <option>Course Enrollment Inquiry</option>
                <option>CAC / SCUML / Tax Coaching Guidance</option>
                <option>Paid Ads & AI Mentorship</option>
                <option>Technical Portal Support</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Message</label>
              <textarea
                rows="4"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can support your learning or business goals..."
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem" }}>
              {loading ? "Sending..." : "Send Support Message"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}