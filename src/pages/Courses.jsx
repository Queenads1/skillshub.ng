import { useState } from "react";
import { Link } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

export default function Courses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", ...new Set(mockCourses.map((course) => course.category))];

  const filteredCourses = mockCourses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || course.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main>
      {/* Catalogue Header Banner */}
      <section className="hero" style={{ padding: "3.5rem 0" }}>
        <div className="container">
          <h1>All Practical Courses & Training Tracks</h1>
          <p>
            Browse our complete library of CAC compliance, tax filing, SCUML, trademark,
            paid advertising, AI content, and software development courses.
          </p>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search courses (e.g., CAC, SCUML, Tax, Meta Ads, AI Video)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Filter Pills & Full Course Grid */}
      <section className="container catalogue-section">
        <div className="catalogue-header">
          <h2>Showing {filteredCourses.length} Course{filteredCourses.length === 1 ? "" : "s"}</h2>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={selectedCategory === category ? "filter-btn active" : "filter-btn"}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="empty-state">
            <h3>No courses matched "{searchTerm}"</h3>
            <p>Try clearing your search or selecting another category.</p>
            <button
              className="btn-primary"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="course-grid">
            {filteredCourses.map((course) => (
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
        )}
      </section>
    </main>
  );
}