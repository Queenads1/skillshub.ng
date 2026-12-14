
const express = require("express");
const db = require("../config/db");

const router = express.Router();

console.log("[SUPPORT] support.js loaded successfully");

// POST /api/support
router.post("/", async (req, res) => {
  console.log("\n========== SUPPORT REQUEST RECEIVED ==========");
  console.log("[SUPPORT] Time:", new Date().toISOString());

  try {
    const { fullName, email, subject, message } = req.body;

    console.log("[SUPPORT] Name:", fullName);
    console.log("[SUPPORT] Email:", email);
    console.log("[SUPPORT] Subject:", subject);

    // Validate fields
    if (!fullName || !email || !subject || !message) {
      console.error("[VALIDATION ERROR] Missing required fields");

      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    console.log("[VALIDATION SUCCESS] All fields are present");

    // Save message to database
    console.log("[DATABASE] Attempting to save message...");

    const [result] = await db.query(
      `INSERT INTO support_messages
       (full_name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [fullName, email, subject, message]
    );

    console.log("[DATABASE SUCCESS] Message ID:", result.insertId);
    console.log("[SUPPORT SUCCESS] Message saved to database.");
    console.log("===============================================\n");

    return res.status(201).json({
      success: true,
      saved: true,
      message: "Your support message has been saved successfully."
    });

  } catch (err) {
    console.error("[SUPPORT DATABASE ERROR]", err);
    console.error("[ERROR MESSAGE]", err.message);
    console.error("[ERROR CODE]", err.code);

    console.log("[SUPPORT FAILED] Message could not be saved.");
    console.log("===============================================\n");

    return res.status(500).json({
      success: false,
      message: "Could not save your support message.",
      error: err.message
    });
  }
});

module.exports = router;
