const fs = require("fs");
const path = require("path");
const os = require("os");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function importSkillsHubToAiven() {
  // Automatically finds your exported SQL file in backend/, backend/cert/, or Downloads
  const candidates = [
    path.join(__dirname, "skillshub_db.sql"),
    path.join(__dirname, "skillshub.sql"),
    path.join(__dirname, "cert", "skillshub_db.sql"),
    path.join(os.homedir(), "Downloads", "skillshub_db.sql"),
    path.join(os.homedir(), "Downloads", "skillshub.sql")
  ];

  const sqlFilePath = candidates.find((p) => fs.existsSync(p));
  if (!sqlFilePath) {
    console.error("❌ Could not find skillshub_db.sql or skillshub.sql in backend/ or Downloads!");
    process.exit(1);
  }

  console.log(`📂 Reading ${sqlFilePath}...`);
  const sqlContent = fs.readFileSync(sqlFilePath, "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 26061,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "defaultdb",
    ssl: { rejectUnauthorized: false },
    multipleStatements: true
  });

  console.log("🔌 Connected to Aiven MySQL! Importing SkillsHub tables & data...");
  await connection.query("SET SESSION sql_require_primary_key = 0;");
  await connection.query(sqlContent);

  const [tables] = await connection.query("SHOW TABLES");
  console.log("✅ Successfully imported tables into Aiven:", tables.map((t) => Object.values(t)[0]));

  await connection.end();
}

importSkillsHubToAiven().catch((err) => {
  console.error("❌ Import failed:", err.message);
  process.exit(1);
});