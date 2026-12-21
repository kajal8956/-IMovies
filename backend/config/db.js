const mysql = require("mysql2");

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "imovies",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.getConnection((error, connection) => {
  if (error) {
    console.error("MySQL Connection Failed:", error.message);
    return;
  }

  console.log("MySQL Database Connected Successfully!");
  connection.release();
});

module.exports = db.promise();