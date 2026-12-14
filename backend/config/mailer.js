const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify Gmail connection
transporter.verify((error, success) => {
  if (error) {
    console.error("GMAIL CONNECTION ERROR:", error);
  } else {
    console.log("GMAIL SERVER READY TO SEND MESSAGES");
  }
});

module.exports = transporter;
