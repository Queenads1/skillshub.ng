const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const supportRoutes = require("./routes/support");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    "https://skillshub-ng.vercel.app",
    "https://skillshub.ng",
    "https://www.skillshub.ng",
    process.env.FRONTEND_URL,
    "http://localhost:5174",
    "http://localhost:5173"
  ].filter(Boolean),
  credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "SkillsHub.ng API is running!" });
});

// Live Database Health Check
app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 + 1 AS solution");
    res.json({
      status: "OK",
      message: "SkillsHub.ng API & Aiven MySQL Database are connected!",
      dbCheck: rows[0].solution
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed",
      error: error.message,
      targetHost: process.env.DB_HOST || "MISSING_DB_HOST",
      targetPort: process.env.DB_PORT || "MISSING_DB_PORT"
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api", hubRoutes);
app.use("/api/support", supportRoutes);

app.listen(PORT, () => {
  console.log(`SkillsHub.ng Backend running on http://localhost:${PORT}`);
});