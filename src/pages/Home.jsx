import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80",
    tag: "CAC • TAX • SCUML • TRADEMARKS",
    headline: "Master Corporate Compliance & Regulatory Filings in Nigeria",
    subtext:
      "Watch real live-portal walkthroughs led by Coach Queen and turn regulatory compliance into a high-income skill."
  },
  {
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=80",
    tag: "META • GOOGLE • TIKTOK • LINKEDIN ADS",
    headline: "Launch High-Converting Paid Ads & AI Marketing Systems",
    subtext:
      "Learn practical customer acquisition, AI video/image creation, and sales funnels built for modern African brands."
  },
  {
    image:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&q=80",
    tag: "FULL-STACK WEB & DATA ANALYTICS",
    headline: "Build Real Software & Executive Dashboards From Scratch",
    subtext:
      "Gain job-ready coding, database, and business intelligence skills with hands-on capstone mentorship."
  }
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const featuredCourses = mockCourses.slice(0, 6);

  // Automatic background slider (advances smoothly every 6 seconds; you can adjust the interval anytime)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const activeHero = heroSlides[currentSlide];

  return (
    <main>
      {/* Animated Background Hero Slideshow */}
      <section className="hero-slider">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.tag}
            className={`hero-slide-bg ${index === currentSlide ? "active" : ""}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        ))}
        <div className="hero-overlay" />

        <div className="container hero-slider-content">
          <span className="hero-pill">{activeHero.tag}</span>
          <h1>{activeHero.headline}</h1>
          <p>{activeHero.subtext}</p>

          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to="/courses" className="btn-primary" style={{ padding: "0.85rem 1.75rem", fontSize: "1rem" }}>
              Explore All 18 Courses
            </Link>
            <Link to="/about" className="btn-gold" style={{ padding: "0.85rem 1.75rem", fontSize: "1rem" }}>
              Meet Coach Queen
            </Link>
          </div>

          {/* Slide Indicators */}
          <div className="hero-dots">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.tag}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                className={`hero-dot ${idx === currentSlide ? "active" : ""}`}
                onClick={() => setCurrentSlide(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Vibrant Proof & Credibility Bar */}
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
            <h2>18+</h2>
            <p>Practical Hands-On Courses</p>
          </div>
          <div className="stat-card stat-emerald">
            <h2>100+</h2>
            <p>Trained Consultants & Marketers</p>
          </div>
        </div>
      </section>

      {/* What We Do (3 Colorful Pillars) */}
      <section className="container" style={{ padding: "4rem 1.25rem 2rem" }}>
        <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 2.5rem" }}>
          <span className="course-badge">WHAT WE DO</span>
          <h2 style={{ marginTop: "0.35rem" }}>Learn Directly From Real Portal Walkthroughs</h2>
          <p style={{ color: "#475569", marginTop: "0.4rem" }}>
            Whether you want to handle your own company filings or earn income serving clients, we show you every click.
          </p>
        </div>

        <div className="course-grid">
          <div className="pillar-card pillar-purple">
            <span className="course-badge">01 • COACHING</span>
            <h3 style={{ marginBottom: "0.5rem" }}>CAC, Tax & SCUML Mastery</h3>
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>
              Step-by-step live demonstrations covering Business Name, LLC, NGO registration, Annual Returns, TaxPro Max, Trademarks, and EFCC SCUML.
            </p>
          </div>

          <div className="pillar-card pillar-blue">
            <span className="course-badge badge-blue">02 • ADVERTISING & AI</span>
            <h3 style={{ marginBottom: "0.5rem" }}>Paid Ads & AI Content Systems</h3>
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>
              Run profitable campaigns on Meta, Google, YouTube, LinkedIn, TikTok, and X—paired with AI video and visual creation tools.
            </p>
          </div>

          <div className="pillar-card pillar-emerald">
            <span className="course-badge badge-emerald">03 • MENTORSHIP</span>
            <h3 style={{ marginBottom: "0.5rem" }}>Build a Profitable Consulting Brand</h3>
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>
              Turn regulatory compliance and digital marketing skills into a structured service business with repeat corporate retainers.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="container catalogue-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <div>
            <span className="course-badge">POPULAR PROGRAMS</span>
            <h2 style={{ marginTop: "0.3rem" }}>Featured Courses</h2>
          </div>
          <Link to="/courses" className="btn-outline">
            View All 18 Courses →
          </Link>
        </div>

        <div className="course-grid">
          {featuredCourses.map((course) => (
            <article key={course.id} className="course-card">
              <img src={course.thumbnail} alt={course.title} className="course-thumb" />
              <div className="course-body">
                <span className="course-badge">{course.category}</span>
                <h3>{course.title}</h3>
                <p className="course-instructor">By {course.instructor}</p>
                <p className="course-desc">{course.description}</p>

                <div className="course-footer">
                  <span className="course-price">₦{course.price.toLocaleString()}</span>
                  <Link to={`/course/${course.id}`} className="btn-primary">
                    View Course
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Vibrant Bottom Call-To-Action */}
      <section className="container" style={{ paddingBottom: "2rem" }}>
        <div className="cta-banner">
          <h2 style={{ marginBottom: "0.6rem" }}>Have Questions About Which Course Fits You?</h2>
          <p style={{ color: "#e0e7ff", maxWidth: "600px", margin: "0 auto 1.5rem" }}>
            Reach out to our Support team or create a free student account to get started right away.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to="/register" className="btn-gold">
              Create Free Account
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