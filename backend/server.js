const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({
  origin: "process.env.FRONTEND_URL",
  credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "SkillsHub.ng API is running on Port 5001!" });
});

app.use("/api/auth", authRoutes);
app.use("/api", hubRoutes);

app.listen(PORT, () => {
  console.log(`SkillsHub.ng Backend running on http://localhost:${PORT}`);
});