
const express = require("express");
const db = require("../config/db");
const transporter = require("../config/mailer");

const router = express.Router();

// POST /api/support
router.post("/", async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body;

    // Validate submitted information
    if (!fullName || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    // STEP 1: Save message to database
    const [result] = await db.query(
      `INSERT INTO support_messages
       (full_name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [fullName, email, subject, message]
    );

    console.log("SUPPORT MESSAGE SAVED:", result.insertId);

    // STEP 2: Send email notification
    try {
      await transporter.sendMail({
        from: `"SkillsHub.ng Support" <${process.env.EMAIL_USER}>`,
        to: process.env.SUPPORT_EMAIL,
        replyTo: email,
        subject: `New Support Message: ${subject}`,
        text: `
You have received a new support message from SkillsHub.ng.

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

      console.log("SUPPORT EMAIL SENT SUCCESSFULLY");

      return res.status(201).json({
        success: true,
        message: "Your message has been saved and email notification sent."
      });

    } catch (emailError) {
      console.error("SUPPORT EMAIL ERROR:", emailError);

      // Message is already saved in the database
      return res.status(201).json({
        success: true,
        saved: true,
        emailSent: false,
        message: "Your message was saved, but email notification could not be sent."
      });
    }

  } catch (err) {
    console.error("SUPPORT DATABASE ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Could not save your support message.",
      error: err.message
    });
  }
});

// Prevent HTML injection in email content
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
