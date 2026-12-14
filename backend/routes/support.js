
const express = require("express");
const db = require("../config/db");
const transporter = require("../config/mailer");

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

    // Save to database
    console.log("[DATABASE] Attempting to save message...");

    const [result] = await db.query(
      `INSERT INTO support_messages
       (full_name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [fullName, email, subject, message]
    );

    console.log("[DATABASE SUCCESS] Message ID:", result.insertId);

    // Send email
    console.log("[EMAIL] Attempting to send notification...");

    try {
      const info = await transporter.sendMail({
        from: `"SkillsHub.ng Support" <${process.env.EMAIL_USER}>`,
        to: process.env.SUPPORT_EMAIL,
        replyTo: email,
        subject: `New Support Message: ${subject}`,
        text: `
New SkillsHub.ng Support Message

Full Name: ${fullName}
Email: ${email}
Subject: ${subject}

Message:
${message}

Message ID: ${result.insertId}
        `,
        html: `
          <h2>New SkillsHub.ng Support Message</h2>
          <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
          <hr>
          <p>Message ID: ${result.insertId}</p>
        `
      });

      console.log("[EMAIL SUCCESS] Email sent successfully");
      console.log("[EMAIL] Message ID:", info.messageId);

      console.log("[SUPPORT SUCCESS] Database and email completed");

      return res.status(201).json({
        success: true,
        saved: true,
        emailSent: true,
        message: "Your message has been saved and email notification sent."
      });

    } catch (emailError) {
      console.error("[EMAIL ERROR]", emailError.message);
      console.error("[EMAIL ERROR CODE]", emailError.code);

      return res.status(201).json({
        success: true,
        saved: true,
        emailSent: false,
        message: "Your message was saved, but email notification could not be sent."
      });
    }

  } catch (err) {
    console.error("[SUPPORT DATABASE/REQUEST ERROR]", err);
    console.error("[ERROR MESSAGE]", err.message);
    console.error("[ERROR CODE]", err.code);

    return res.status(500).json({
      success: false,
      message: "Could not save your support message.",
      error: err.message
    });
  }
});

// Prevent HTML injection
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

module.exports = router;
