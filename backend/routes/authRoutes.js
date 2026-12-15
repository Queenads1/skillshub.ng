const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// Ensure users table exists and detect password column name automatically
async function getPasswordColumnName() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'client',
      staff_role VARCHAR(100) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [cols] = await db.query("SHOW COLUMNS FROM users");
  const colNames = cols.map((c) => c.Field);
  if (colNames.includes("password")) return "password";
  if (colNames.includes("password_hash")) return "password_hash";

  await db.query("ALTER TABLE users ADD COLUMN password VARCHAR(255) NOT NULL");
  return "password";
}

// POST /api/auth/register (Public registration locked strictly to "client")
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    const pwdCol = await getPasswordColumnName();

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const userRole = "client";
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (full_name, email, ${pwdCol}, role) VALUES (?, ?, ?, ?)`,
      [fullName, email, passwordHash, userRole]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role: userRole, fullName },
      process.env.JWT_SECRET || "qcs_super_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: { id: result.insertId, fullName, email, role: userRole }
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: `Registration failed: ${err.message}` });
  }
});

// POST /api/auth/login (Clients & Database-Verified Admins)
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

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
        subRole: user.sub_role || (user.role === "admin" ? "Super Admin" : null)
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: `Login failed: ${err.message}` });
  }
});

module.exports = router;