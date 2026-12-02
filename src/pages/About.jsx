import { Link } from "react-router-dom";

export default function About() {
  return (
    <main>
      {/* Hero Banner */}
      <section className="hero" style={{ padding: "4rem 0" }}>
        <div className="container">
          <span className="hero-pill">ABOUT SKILLSHUB.NG</span>
          <h1 style={{ marginTop: "1rem" }}>
            Practical "Watch-Me-Do-It" Corporate, Compliance & Advertising Academy
          </h1>
          <p>
            Equipping Nigerian entrepreneurs, consultants, and professionals with high-income
            regulatory, marketing, and digital skills.
          </p>
        </div>
      </section>

      {/* Impact Metrics Strip */}
      <section className="container" style={{ marginTop: "-2.25rem", position: "relative", zIndex: 10 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1.1rem"
          }}
        >
          <div className="stat-card stat-purple">
            <h2>2,000+</h2>
            <p>Businesses Registered</p>
          </div>
          <div className="stat-card stat-blue">
            <h2>50+</h2>
            <p>Businesses Protected From Tax Defaults</p>
          </div>
          <div className="stat-card stat-emerald">
            <h2>100+</h2>
            <p>Students Trained in Compliance & Ads</p>
          </div>
        </div>
      </section>

      {/* The 3 Core Pillars */}
      <section className="container" style={{ padding: "4rem 1.25rem" }}>
        <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 2.5rem" }}>
          <span className="course-badge badge-blue">OUR METHODOLOGY</span>
          <h2 style={{ marginTop: "0.35rem" }}>How We Empower You</h2>
          <p style={{ color: "#575068", marginTop: "0.4rem" }}>
            We combine practical screen-share walkthroughs with hands-on business advisory.
          </p>
        </div>

        <div className="course-grid">
          <div className="pillar-card pillar-purple">
            <span className="course-badge">01 • COACHING</span>
            <h3 style={{ marginBottom: "0.5rem" }}>Step-by-Step Video Walkthroughs</h3>
            <p style={{ color: "#4a4358", fontSize: "0.95rem" }}>
              No fluff or outdated theory. Watch real live-portal demonstrations for CAC CRP
              registrations, TaxPro Max filings, EFCC SCUML, Trademarks, Meta/Google Ads, and AI tools.
            </p>
          </div>

          <div className="pillar-card pillar-blue">
            <span className="course-badge badge-blue">02 • MENTORSHIP</span>
            <h3 style={{ marginBottom: "0.5rem" }}>Monetize Your Expertise</h3>
            <p style={{ color: "#4a4358", fontSize: "0.95rem" }}>
              We guide young professionals and business owners on how to package corporate compliance,
              social media management, and advertising skills into profitable consulting services.
            </p>
          </div>

          <div className="pillar-card pillar-emerald">
            <span className="course-badge badge-emerald">03 • CONSULTING</span>
            <h3 style={{ marginBottom: "0.5rem" }}>Done-For-You Corporate Advisory</h3>
            <p style={{ color: "#4a4358", fontSize: "0.95rem" }}>
              Through Queen Corporate Services Ltd and Queen Ads, we also deliver business registration,
              post-incorporation compliance, tax administration, and advertising directly for SMEs.
            </p>
          </div>
        </div>
      </section>

      {/* Luxury Editorial Meet the Founder Section */}
      <section className="founder-section">
        <div className="container">
          <div className="founder-card">
            {/* Gold-Framed Portrait */}
            <div>
              <div className="founder-photo-frame">
                <img
                  src="/coach-queen.jpg"
                  alt="Uchedu Chidimma Esther (Coach Queen)"
                  className="founder-photo"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80";
                  }}
                />
              </div>
              <div className="founder-caption">
                <h4>Uchedu Chidimma Esther</h4>
                <span>Founder & Director • Coach Queen</span>
              </div>
            </div>

            {/* Executive Biography */}
            <div>
              <span className="hero-pill">MEET THE FOUNDER</span>
              <h2 style={{ fontSize: "2.25rem", marginTop: "0.85rem", lineHeight: 1.2 }}>
                Uchedu Chidimma Esther
              </h2>
              <p style={{ color: "#f3d576", fontWeight: 600, fontSize: "0.95rem", marginTop: "0.35rem" }}>
                Certified Business Consultant • Director, Queen Corporate Services Ltd & Queen Ads
              </p>

              <blockquote className="founder-quote">
                “Building a legacy centred on entrepreneurship, business empowerment, and service.”
              </blockquote>

              <p style={{ color: "#e5e0ec", fontSize: "0.98rem", marginBottom: "1rem" }}>
                <strong>Uchedu Chidimma Esther</strong> is an entrepreneur, certified business consultant,
                and corporate services professional with a strong passion for business growth, regulatory
                compliance, advertising, and professional development.
              </p>

              <p style={{ color: "#e5e0ec", fontSize: "0.98rem", marginBottom: "1rem" }}>
                She is the Founder and Director of <strong>Queen Corporate Services Ltd</strong>, a firm
                providing business registration, post-incorporation services, tax compliance support, and
                other regulatory solutions. She is also the Founder and Director of <strong>Queen Ads</strong>,
                a business focused on advertising, marketing, public relations, and training.
              </p>

              <p style={{ color: "#e5e0ec", fontSize: "0.98rem", marginBottom: "1rem" }}>
                Over the past two years, she has facilitated the registration of more than{" "}
                <strong style={{ color: "#f3d576" }}>2,000 businesses</strong>, supported over{" "}
                <strong style={{ color: "#f3d576" }}>50 businesses</strong> in avoiding potential tax
                defaults, and trained over <strong style={{ color: "#f3d576" }}>100 students</strong> in
                business compliance and advertising. Her areas of expertise include business registration
                and formalisation, corporate and regulatory compliance, tax administration, advertising
                strategy, marketing, public relations, and training.
              </p>

              <p style={{ color: "#e5e0ec", fontSize: "0.98rem", marginBottom: "1.5rem" }}>
                She is a graduate with a <strong>BSc. in Chemistry</strong> at the{" "}
                <strong>National Open University of Nigeria</strong>.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                {[
                  "Business Registration & Formalisation",
                  "Corporate & Regulatory Compliance",
                  "Tax Administration",
                  "Advertising Strategy & PR",
                  "Marketing & Training"
                ].map((skill) => (
                  <span key={skill} className="founder-skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container" style={{ padding: "4rem 1.25rem 1.5rem" }}>
        <div className="cta-banner">
          <h2 style={{ marginBottom: "0.6rem" }}>Ready to Learn Directly From Coach Queen?</h2>
          <p style={{ color: "#e2dce8", maxWidth: "600px", margin: "0 auto 1.6rem" }}>
            Enroll in any practical compliance, advertising, or business growth course today—or
            reach out directly for personalized guidance.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to="/courses" className="btn-gold">
              Explore All Courses
            </Link>
            <Link to="/contact" className="btn-outline">
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}