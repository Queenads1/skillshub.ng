const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// POST /api/auth/register (Public registration restricted to student or instructor)
router.post("/register", async (req, res) => {
  try {
    console.log("REGISTRATION REQUEST RECEIVED");
    console.log("Request body:", req.body);
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const allowedPublicRoles = ["student", "instructor"];
    const userRole = allowedPublicRoles.includes(role) ? role : "student";

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [fullName, email, passwordHash, userRole]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role: userRole, fullName },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: { id: result.insertId, fullName, email, role: userRole }
    });
  } catch (err) {
    console.error("REGISTRATION ERROR:", err);

    res.status(500).json({
      message: "Registration failed.",
      error: err.message
    });
  }
});

// POST /api/auth/login (Students, Instructors & Database-Verified Admins)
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
      return res.status(403).json({ message: `This account is not registered as an ${role}.` });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullName: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user.id, fullName: user.full_name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed.", error: err.message });
  }
});

module.exports = router;