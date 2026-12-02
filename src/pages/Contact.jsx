import { useState } from "react";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Course Enrollment Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="container" style={{ padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <div style={{ maxWidth: "680px", margin: "0 auto" }}>
        <span className="course-badge">SUPPORT & INQUIRIES</span>
        <h1 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Get in Touch With Us</h1>
        <p style={{ color: "#64748b", marginBottom: "2rem" }}>
          Have questions about a course, corporate training for your team, or affiliate partnerships?
          Send us a message and our team will respond promptly.
        </p>

        {submitted ? (
          <div style={{ background: "#ecfdf5", border: "1px solid #10b981", padding: "2rem", borderRadius: "12px", textAlign: "center" }}>
            <h3 style={{ color: "#065f46", marginBottom: "0.5rem" }}>Message Received!</h3>
            <p style={{ color: "#047857", marginBottom: "1.25rem" }}>
              Thank you, <strong>{name}</strong>. Our support team will reply to <strong>{email}</strong> shortly.
            </p>
            <button className="btn-primary" onClick={() => setSubmitted(false)}>
              Send Another Message
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Your Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Subject</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              >
                <option>Course Enrollment Inquiry</option>
                <option>CAC / Tax / SCUML Consultation</option>
                <option>Affiliate & Partnership Program</option>
                <option>Technical Support</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Message</label>
              <textarea
                rows="4"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can Coach Queen and the SkillsHub.ng team help you?"
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ padding: "0.85rem" }}>
              Send Message
            </button>
          </form>
        )}
      </div>
    </main>
  );
}