import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            SkillsHub<span className="brand-dot">.ng</span>
          </Link>
          <p className="footer-desc">
            Practical digital, corporate compliance, and business skills training tailored for
            entrepreneurs and professionals across Nigeria.
          </p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Coach Queen</Link></li>
            <li><Link to="/courses">All Courses</Link></li>
            <li><Link to="/contact">Support & Contact</Link></li>
            <li><Link to="/login">Student & Instructor Login</Link></li>
          </ul>
        </div>

        <div>
          <h4>Popular Tracks</h4>
          <ul className="footer-links">
            <li>CAC & Regulatory Compliance</li>
            <li>Paid Advertising (Meta, Google, TikTok)</li>
            <li>AI Video & Image Creation</li>
            <li>Full-Stack Web Development</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} SkillsHub.ng — Powered by Queen Corporate Services Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}