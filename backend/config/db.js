// // const mysql = require("mysql2/promise");
// // require("dotenv").config();

// // const pool = mysql.createPool({
// //   host: process.env.DB_HOST || "localhost",
// //   user: process.env.DB_USER || "root",
// //   password: process.env.DB_PASSWORD || "",
// //   database: process.env.DB_NAME || "skillshub_db",
// //   waitForConnections: true,
// //   connectionLimit: 10,
// //   queueLimit: 0
// // });

// // module.exports = pool;




// const mysql = require("mysql2/promise");
// const dotenv = require("dotenv");
// const fs = require("fs");
// const path = require("path");

// // Load backend environment variables
// dotenv.config({
//   path: path.resolve(__dirname, "../.env")
// });

// // Load TiDB SSL certificate
// const ca = fs.readFileSync(
//   path.resolve(__dirname, "../cert/ca.pem")
// );

// // Create database connection pool
// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT || 4000),
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,

//   ssl: {
//     ca: ca
//   },

//   waitForConnections: true,
//   connectionLimit: 5,
//   queueLimit: 0
// });

// module.exports = pool;




const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
  path: path.resolve(__dirname, "../.env")
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "skillshub_db",
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0
});

module.exports = pool;
