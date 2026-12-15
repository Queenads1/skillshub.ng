const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../config/db");

const router = express.Router();

// Ensure users table exists and has compatible columns (role, sub_role, phone, avatar_url, reset_token)
async function getPasswordColumnName() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'student',
      sub_role VARCHAR(100) DEFAULT NULL,
      phone VARCHAR(50) DEFAULT NULL,
      avatar_url LONGTEXT DEFAULT NULL,
      reset_token VARCHAR(64) DEFAULT NULL,
      reset_expires BIGINT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [cols] = await db.query("SHOW COLUMNS FROM users");
  const colNames = cols.map((c) => c.Field);

  // Widen role column so ENUM('client','admin') never truncates 'student' or 'instructor'
  if (colNames.includes("role")) {
    await db.query("ALTER TABLE users MODIFY COLUMN role VARCHAR(50) DEFAULT 'student'");
  }
  if (!colNames.includes("sub_role")) {
    await db.query("ALTER TABLE users ADD COLUMN sub_role VARCHAR(100) DEFAULT NULL");
  }
  if (!colNames.includes("phone")) {
    await db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(50) DEFAULT NULL");
  }
  if (!colNames.includes("avatar_url")) {
    await db.query("ALTER TABLE users ADD COLUMN avatar_url LONGTEXT DEFAULT NULL");
  }
  if (!colNames.includes("reset_token")) {
    await db.query("ALTER TABLE users ADD COLUMN reset_token VARCHAR(64) DEFAULT NULL");
  }
  if (!colNames.includes("reset_expires")) {
    await db.query("ALTER TABLE users ADD COLUMN reset_expires BIGINT DEFAULT NULL");
  }

  if (colNames.includes("password")) return "password";
  if (colNames.includes("password_hash")) return "password_hash";

  await db.query("ALTER TABLE users ADD COLUMN password VARCHAR(255) NOT NULL");
  return "password";
}

// POST /api/auth/register (Public registration for Students & Instructors)
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    const pwdCol = await getPasswordColumnName();

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // Allow student or instructor during public signup; block self-assigning admin
    const userRole = role === "instructor" ? "instructor" : "student";
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (full_name, email, ${pwdCol}, role) VALUES (?, ?, ?, ?)`,
      [fullName, email, passwordHash, userRole]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role: userRole, fullName },
      process.env.JWT_SECRET || "skillshub_super_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        fullName,
        email,
        role: userRole,
        phone: "",
        avatarUrl: ""
      }
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: `Registration failed: ${err.message}` });
  }
});

// POST /api/auth/login (Students, Instructors & Database-Verified Admins)
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    await getPasswordColumnName();

    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = rows[0];
    if (role && user.role !== role) {
      return res.status(403).json({ message: `This account does not have ${role} access.` });
    }

    const storedHash = user.password || user.password_hash;
    const isMatch = await bcrypt.compare(password, storedHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        subRole: user.sub_role || (user.role === "admin" ? "Super Admin" : null),
        fullName: user.full_name
      },
      process.env.JWT_SECRET || "skillshub_super_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        subRole: user.sub_role || (user.role === "admin" ? "Super Admin" : null),
        phone: user.phone || "",
        avatarUrl: user.avatar_url || ""
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: `Login failed: ${err.message}` });
  }
});

// POST /api/auth/forgot-password (Generates a 6-character reset code for any account)
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email address is required." });
    }

    await getPasswordColumnName();

    const [rows] = await db.query("SELECT id FROM users WHERE email = ?", [email.trim()]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No account found with that email address." });
    }

    const resetToken = crypto.randomBytes(3).toString("hex").toUpperCase();
    const resetExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

    await db.query(
      "UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?",
      [resetToken, resetExpires, rows[0].id]
    );

    res.json({
      message: "Password reset code generated!",
      resetToken
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: `Could not generate reset code: ${err.message}` });
  }
});

// POST /api/auth/reset-password (Verifies reset code and saves new hashed password)
router.post("/reset-password", async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ message: "Email, reset code, and new password are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const pwdCol = await getPasswordColumnName();

    const [rows] = await db.query(
      "SELECT id, reset_token, reset_expires FROM users WHERE email = ?",
      [email.trim()]
    );
    const user = rows[0];

    if (!user || !user.reset_token || user.reset_token !== resetToken.trim().toUpperCase()) {
      return res.status(400).json({ message: "Invalid or expired reset code." });
    }
    if (user.reset_expires && Number(user.reset_expires) < Date.now()) {
      return res.status(400).json({ message: "Reset code has expired. Please request a new one." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query(
      `UPDATE users SET ${pwdCol} = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?`,
      [hashedPassword, user.id]
    );

    res.json({ message: "Password reset successful! You can now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: `Password reset failed: ${err.message}` });
  }
});

module.exports = router;