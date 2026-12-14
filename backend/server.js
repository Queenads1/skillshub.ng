const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const supportRoutes = require("./routes/support");



const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors({
  origin: ["https://skillshub-ng.vercel.app",process.env.FRONTEND_URL, "http://localhost:5174"],
  credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "SkillsHub.ng API is running on Port 5000!" });
});

app.use("/api/auth", authRoutes);
app.use("/api", hubRoutes);
app.use("/api/support", supportRoutes);

app.listen(PORT, () => {
  console.log(`SkillsHub.ng Backend running on http://localhost:${PORT}`);
});