const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

dotenv.config({
  path: path.resolve(__dirname, "../.env")
});

const caPath = path.resolve(__dirname, "../cert/ca.pem");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "skillshub_db",

  ssl: {
    ca: fs.readFileSync(caPath)
  },

  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0
});

module.exports = pool;
