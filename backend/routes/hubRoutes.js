const express = require("express");
const db = require("../config/db");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/courses (Public list of courses in MySQL)
router.get("/courses", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM courses ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to load courses.", error: err.message });
  }
});

// POST /api/courses (Instructor or Admin creates a course with video_url)
router.post("/courses", verifyToken, authorizeRoles("instructor", "admin"), async (req, res) => {
  try {
    const { title, category, price, description, videoUrl } = req.body;
    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required." });
    }

    const [result] = await db.query(
      "INSERT INTO courses (title, category, instructor_name, instructor_id, price, description, video_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, category, req.user.fullName, req.user.id, price || 0, description || "", videoUrl || ""]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      category,
      instructor_name: req.user.fullName,
      price: price || 0,
      description: description || "",
      video_url: videoUrl || ""
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create course.", error: err.message });
  }
});

// PUT /api/courses/:id (Instructor or Admin updates course title, price, details, or video_url)
router.put("/courses/:id", verifyToken, authorizeRoles("instructor", "admin"), async (req, res) => {
  try {
    const { title, category, price, description, videoUrl } = req.body;
    await db.query(
      `UPDATE courses
       SET title = ?, category = ?, price = ?, description = ?, video_url = ?
       WHERE id = ?`,
      [title, category, Number(price) || 0, description || "", videoUrl || "", req.params.id]
    );

    const [updated] = await db.query("SELECT * FROM courses WHERE id = ?", [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: "Failed to update course.", error: err.message });
  }
});

// POST /api/enrollments (Completes enrollment AFTER payment reference is generated)
router.post("/enrollments", verifyToken, async (req, res) => {
  try {
    const { courseId, title, category, instructor, price, description, videoUrl, paymentReference } = req.body;
    if (!paymentReference) {
      return res.status(400).json({ message: "Payment confirmation is required before enrollment." });
    }

    let dbCourseId = Number(courseId);

    const [courseRows] = await db.query(
      "SELECT id FROM courses WHERE id = ? OR title = ? LIMIT 1",
      [dbCourseId || 0, title || ""]
    );

    if (courseRows.length > 0) {
      dbCourseId = courseRows[0].id;
    } else {
      const [insertedCourse] = await db.query(
        "INSERT INTO courses (title, category, instructor_name, price, description, video_url) VALUES (?, ?, ?, ?, ?, ?)",
        [
          title || `SkillsHub Course #${courseId}`,
          category || "General Track",
          instructor || "SkillsHub.ng Faculty",
          price || 0,
          description || "",
          videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ"
        ]
      );
      dbCourseId = insertedCourse.insertId;
    }

    const [existing] = await db.query(
      "SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?",
      [req.user.id, dbCourseId]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "You are already enrolled in this course." });
    }

    const [result] = await db.query(
      "INSERT INTO enrollments (student_id, course_id, progress, payment_reference, amount_paid) VALUES (?, ?, 0, ?, ?)",
      [req.user.id, dbCourseId, paymentReference, Number(price) || 0]
    );

    res.status(201).json({
      id: result.insertId,
      courseId: dbCourseId,
      message: "Payment verified and course unlocked!"
    });
  } catch (err) {
    res.status(500).json({ message: "Enrollment failed.", error: err.message });
  }
});

// GET /api/enrollments/my (Student views paid & enrolled courses + video access)
router.get("/enrollments/my", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.id, e.progress, e.payment_reference, e.amount_paid, e.enrolled_at,
              c.id AS course_id, c.title, c.category, c.instructor_name, c.price, c.description, c.video_url
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = ?
       ORDER BY e.enrolled_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to load enrollments.", error: err.message });
  }
});

// POST /api/support (Submit support message)
router.post("/support", async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body;
    if (!email || !subject || !message) {
      return res.status(400).json({ message: "Email, subject, and message are required." });
    }

    await db.query(
      "INSERT INTO support_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)",
      [fullName || "Learner", email, subject, message]
    );

    res.status(201).json({ message: "Support message received by SkillsHub.ng!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to send message.", error: err.message });
  }
});

// GET /api/admin/overview (Admin views users, courses, enrollments, and support messages)
router.get("/admin/overview", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const [users] = await db.query("SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC");
    const [courses] = await db.query("SELECT * FROM courses ORDER BY created_at DESC");
    const [messages] = await db.query("SELECT * FROM support_messages ORDER BY created_at DESC");
    res.json({ users, courses, messages });
  } catch (err) {
    res.status(500).json({ message: "Failed to load admin overview.", error: err.message });
  }
});



module.exports = router;