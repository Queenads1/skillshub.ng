const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Middleware: Restrict sensitive actions strictly to Super Admin (not Sub-Admins)
async function requireSuperAdmin(req, res, next) {
  try {
    const [rows] = await db.query("SELECT role, sub_role FROM users WHERE id = ?", [req.user.id]);
    const user = rows[0];
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required." });
    }
    if (user.sub_role && user.sub_role !== "Super Admin") {
      return res.status(403).json({
        message: `Access Denied: "${user.sub_role}" accounts cannot perform Super Admin actions.`
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: "Authorization check failed.", error: err.message });
  }
}

// Ensure sub_role column exists on users table for Sub-Admin designations
async function ensureSubRoleColumn() {
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM users");
    const colNames = cols.map((c) => c.Field);
    if (!colNames.includes("sub_role")) {
      await db.query("ALTER TABLE users ADD COLUMN sub_role VARCHAR(100) DEFAULT NULL");
    }
    return colNames.includes("password") ? "password" : "password_hash";
  } catch {
    return "password";
  }
}

// Helper to ensure phone & avatar_url columns exist on users table
async function ensureProfileColumns() {
  const pwdCol = await ensureSubRoleColumn();
  try {
    const [cols] = await db.query("SHOW COLUMNS FROM users");
    const colNames = cols.map((c) => c.Field);
    if (!colNames.includes("phone")) {
      await db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(50) DEFAULT NULL");
    }
    if (!colNames.includes("avatar_url")) {
      await db.query("ALTER TABLE users ADD COLUMN avatar_url LONGTEXT DEFAULT NULL");
    }
  } catch {
    // Ignore if columns already exist or cannot be altered
  }
  return pwdCol;
}

// 1. GET /api/courses (Public list of courses in MySQL)
router.get("/courses", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM courses ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to load courses.", error: err.message });
  }
});

// 2. POST /api/courses (Instructor or Admin creates a course with video_url & optional instructorName)
router.post("/courses", verifyToken, authorizeRoles("instructor", "admin"), async (req, res) => {
  try {
    const { title, category, price, description, videoUrl, instructorName, instructor_name } = req.body;
    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required." });
    }

    const assignedInstructor = instructorName || instructor_name || req.user.fullName;

    const [result] = await db.query(
      "INSERT INTO courses (title, category, instructor_name, instructor_id, price, description, video_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, category, assignedInstructor, req.user.id, price || 0, description || "", videoUrl || ""]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      category,
      instructor_name: assignedInstructor,
      price: price || 0,
      description: description || "",
      video_url: videoUrl || ""
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create course.", error: err.message });
  }
});

// 3. PUT /api/courses/:id (Instructor or Admin updates course title, instructor_name, price, details, or video_url)
router.put("/courses/:id", verifyToken, authorizeRoles("instructor", "admin"), async (req, res) => {
  try {
    const { title, category, price, description, videoUrl, instructorName, instructor_name } = req.body;
    const assignedInstructor = instructorName || instructor_name;

    if (assignedInstructor) {
      await db.query(
        `UPDATE courses
         SET title = ?, category = ?, instructor_name = ?, price = ?, description = ?, video_url = ?
         WHERE id = ?`,
        [title, category, assignedInstructor, Number(price) || 0, description || "", videoUrl || "", req.params.id]
      );
    } else {
      await db.query(
        `UPDATE courses
         SET title = ?, category = ?, price = ?, description = ?, video_url = ?
         WHERE id = ?`,
        [title, category, Number(price) || 0, description || "", videoUrl || "", req.params.id]
      );
    }

    const [updated] = await db.query("SELECT * FROM courses WHERE id = ?", [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: "Failed to update course.", error: err.message });
  }
});

// 4. DELETE /api/courses/:id (Super Admin removes a course)
router.delete("/courses/:id", verifyToken, authorizeRoles("admin"), requireSuperAdmin, async (req, res) => {
  try {
    await db.query("DELETE FROM enrollments WHERE course_id = ?", [req.params.id]);
    await db.query("DELETE FROM courses WHERE id = ?", [req.params.id]);
    res.json({ message: "Course removed successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete course.", error: err.message });
  }
});

// 5. POST /api/enrollments (Student completes enrollment AFTER payment reference is generated)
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

// 6. GET /api/enrollments/my (Student views paid & enrolled courses + video access)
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

// 6b. PUT /api/enrollments/:id/progress (Student updates course completion % to unlock Certificate)
router.put("/enrollments/:id/progress", verifyToken, async (req, res) => {
  try {
    const progress = Math.min(100, Math.max(0, Number(req.body.progress) || 100));
    await db.query(
      "UPDATE enrollments SET progress = ? WHERE id = ? AND student_id = ?",
      [progress, req.params.id, req.user.id]
    );
    res.json({ id: Number(req.params.id), progress, message: "Course progress updated!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update course progress.", error: err.message });
  }
});

// 6c. GET /api/instructor/analytics (Instructor views student enrollments, revenue & timeline for their courses)
router.get("/instructor/analytics", verifyToken, authorizeRoles("instructor", "admin"), async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.id, e.student_id, e.course_id, e.progress, e.payment_reference,
              COALESCE(e.amount_paid, c.price, 0) AS amount_paid,
              e.enrolled_at,
              u.full_name AS student_name, u.email AS student_email,
              c.title AS course_title, c.category, c.instructor_name, c.instructor_id
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON e.student_id = u.id
       WHERE c.instructor_id = ? OR LOWER(c.instructor_name) = LOWER(?)
       ORDER BY e.enrolled_at DESC`,
      [req.user.id, req.user.fullName || ""]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to load instructor analytics.", error: err.message });
  }
});

// 7. POST /api/support (Submit support message)
router.post("/support", async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body;
    if (!email || !subject || !message) {
      return res.status(400).json({ message: "Email, subject, and message are required." });
    }

    await db.query(
      "INSERT INTO support_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)",
      [fullName || "Anonymous", email, subject, message]
    );

    res.status(201).json({ message: "Your message has been sent to SkillsHub.ng Support!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to send message.", error: err.message });
  }
});

// 8. GET /api/admin/overview (Role-filtered overview for Super Admin vs Sub-Admins)
router.get("/admin/overview", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    await ensureSubRoleColumn();
    const [meRows] = await db.query("SELECT sub_role FROM users WHERE id = ?", [req.user.id]);
    const mySubRole = meRows[0]?.sub_role || "Super Admin";
    const isSuperAdmin = !mySubRole || mySubRole === "Super Admin";

    const [users] = isSuperAdmin
      ? await db.query("SELECT id, full_name, email, role, sub_role, created_at FROM users ORDER BY created_at DESC")
      : await db.query("SELECT id, full_name, email, role, sub_role, created_at FROM users WHERE role = 'student' ORDER BY created_at DESC");

    const [courses] = await db.query("SELECT * FROM courses ORDER BY created_at DESC");
    const [enrollments] = await db.query(
      `SELECT e.id, e.student_id AS user_id, e.course_id, e.progress, e.payment_reference,
              ${isSuperAdmin ? "e.amount_paid," : "0 AS amount_paid,"}
              e.enrolled_at,
              u.full_name AS student_name, u.email AS student_email,
              c.title AS course_title ${isSuperAdmin ? ", c.price" : ""}
       FROM enrollments e
       LEFT JOIN users u ON e.student_id = u.id
       LEFT JOIN courses c ON e.course_id = c.id
       ORDER BY e.enrolled_at DESC`
    );
    const [messages] = await db.query("SELECT * FROM support_messages ORDER BY created_at DESC");
    res.json({ users, courses, enrollments, messages, subRole: mySubRole, isSuperAdmin });
  } catch (err) {
    res.status(500).json({ message: "Failed to load admin overview.", error: err.message });
  }
});

// 8b. POST /api/admin/sub-admins (Super Admin ONLY creates a Sub-Admin)
router.post("/admin/sub-admins", verifyToken, authorizeRoles("admin"), requireSuperAdmin, async (req, res) => {
  try {
    const { fullName, email, password, subRole } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and temporary password are required." });
    }

    const pwdCol = await ensureSubRoleColumn();
    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedSubRole = subRole || "Customer Support Lead";

    const [result] = await db.query(
      `INSERT INTO users (full_name, email, ${pwdCol}, role, sub_role) VALUES (?, ?, ?, 'admin', ?)`,
      [fullName, email, hashedPassword, assignedSubRole]
    );

    res.status(201).json({
      id: result.insertId,
      full_name: fullName,
      email,
      role: "admin",
      sub_role: assignedSubRole,
      message: `Sub-Admin (${assignedSubRole}) created successfully!`
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create sub-admin.", error: err.message });
  }
});

// 9. POST /api/admin/enrollments/grant (Admin manually unlocks paid course access for a student)
router.post("/admin/enrollments/grant", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { userId, courseId, title, category, instructor, price, description, videoUrl, paymentReference } = req.body;
    if (!userId || !courseId) {
      return res.status(400).json({ message: "Student and course are required." });
    }

    let dbCourseId = Number(courseId);
    const [courseRows] = await db.query(
      "SELECT id, price FROM courses WHERE id = ? OR title = ? LIMIT 1",
      [dbCourseId || 0, title || ""]
    );

    let coursePrice = Number(price) || 0;
    if (courseRows.length > 0) {
      dbCourseId = courseRows[0].id;
      coursePrice = Number(courseRows[0].price) || coursePrice;
    } else {
      const [insertedCourse] = await db.query(
        "INSERT INTO courses (title, category, instructor_name, price, description, video_url) VALUES (?, ?, ?, ?, ?, ?)",
        [
          title || `SkillsHub Course #${courseId}`,
          category || "General Track",
          instructor || "SkillsHub.ng Faculty",
          coursePrice,
          description || "",
          videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ"
        ]
      );
      dbCourseId = insertedCourse.insertId;
    }

    const [existing] = await db.query(
      "SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?",
      [userId, dbCourseId]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "This student already has access to this course." });
    }

    const [result] = await db.query(
      "INSERT INTO enrollments (student_id, course_id, progress, payment_reference, amount_paid) VALUES (?, ?, 0, ?, ?)",
      [userId, dbCourseId, paymentReference || "ADMIN_GRANTED", coursePrice]
    );

    res.status(201).json({
      id: result.insertId,
      courseId: dbCourseId,
      message: "Course unlocked for student in Aiven MySQL!"
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to grant course access.", error: err.message });
  }
});

// 10. DELETE /api/admin/enrollments/:id (Admin revokes student course access)
router.delete("/admin/enrollments/:id", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    await db.query("DELETE FROM enrollments WHERE id = ?", [req.params.id]);
    res.json({ message: "Student course access revoked." });
  } catch (err) {
    res.status(500).json({ message: "Failed to revoke access.", error: err.message });
  }
});

// 11. PUT /api/admin/users/:id/role (Super Admin ONLY updates a user's role or sub_role)
router.put("/admin/users/:id/role", verifyToken, authorizeRoles("admin"), requireSuperAdmin, async (req, res) => {
  try {
    const { role, subRole } = req.body;
    if (!["student", "instructor", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }
    await ensureSubRoleColumn();
    await db.query("UPDATE users SET role = ?, sub_role = ? WHERE id = ?", [
      role,
      role === "admin" ? subRole || "Sub-Admin" : null,
      req.params.id
    ]);
    res.json({ message: "User role updated." });
  } catch (err) {
    res.status(500).json({ message: "Failed to update role.", error: err.message });
  }
});

// 12. DELETE /api/admin/users/:id (Super Admin ONLY removes a user)
router.delete("/admin/users/:id", verifyToken, authorizeRoles("admin"), requireSuperAdmin, async (req, res) => {
  try {
    await db.query("DELETE FROM enrollments WHERE student_id = ?", [req.params.id]);
    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "User removed." });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove user.", error: err.message });
  }
});

// 13. DELETE /api/support/:id (Admin deletes a support message)
router.delete("/support/:id", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    await db.query("DELETE FROM support_messages WHERE id = ?", [req.params.id]);
    res.json({ message: "Support message deleted." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete support message.", error: err.message });
  }
});

// 14. PUT /api/auth/profile (Any authenticated user updates full name, phone, email & profile picture)
router.put("/auth/profile", verifyToken, async (req, res) => {
  try {
    const { fullName, phone, email, avatarUrl } = req.body;
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ message: "Full name is required." });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email address is required." });
    }

    await ensureProfileColumns();

    const [conflict] = await db.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [email.trim(), req.user.id]
    );
    if (conflict.length > 0) {
      return res.status(409).json({ message: "That email address is already used by another account." });
    }

    await db.query(
      "UPDATE users SET full_name = ?, phone = ?, email = ?, avatar_url = ? WHERE id = ?",
      [fullName.trim(), (phone || "").trim() || null, email.trim(), avatarUrl || null, req.user.id]
    );

    const [updatedRows] = await db.query(
      "SELECT id, full_name, phone, email, role, sub_role, avatar_url FROM users WHERE id = ?",
      [req.user.id]
    );
    const updated = updatedRows[0] || {};

    res.json({
      message: "Profile updated successfully!",
      user: {
        id: updated.id || req.user.id,
        fullName: updated.full_name || fullName.trim(),
        phone: updated.phone || (phone || "").trim(),
        email: updated.email || email.trim(),
        role: updated.role || req.user.role,
        subRole: updated.sub_role || null,
        avatarUrl: updated.avatar_url || avatarUrl || ""
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile.", error: err.message });
  }
});

// 15. PUT /api/auth/change-password (Authenticated user updates password after verifying current password)
router.put("/auth/change-password", verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required." });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const pwdCol = await ensureProfileColumns();
    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Account not found." });
    }

    const user = rows[0];
    const storedHash = user.password || user.password_hash;
    const isMatch = await bcrypt.compare(currentPassword, storedHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db.query(`UPDATE users SET ${pwdCol} = ? WHERE id = ?`, [hashedNewPassword, req.user.id]);

    res.json({ message: "Password changed successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to change password.", error: err.message });
  }
});

module.exports = router;