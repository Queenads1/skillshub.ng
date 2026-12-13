// const pool = require("./config/db");

// async function testConnection() {
//   try {
//     const [result] = await pool.query(
//       "SELECT DATABASE() AS db"
//     );

//     console.log("Connected to TiDB successfully!");
//     console.log(result);

//   } catch (error) {
//     console.log("Connection failed:", error.message);

//   } finally {
//     await pool.end();
//   }
// }

// testConnection();