const cron = require("node-cron");
const DigestClient = require("digest-fetch");
const mysql = require("mysql");
const connected_pool = require("../configs/databases");
const db = require("../configs/db.json");
// Create a MySQL connection pool
const pool = mysql.createPool({
  timezone: '+7:00',
  connectionLimit: 10,
  host: '43.229.134.24',
  user: 'tapro_db',
  port: 3306,
  password: 'b3SBLvsWCUXrmgUjp8HD',
  database: db.base,
  charset: 'utf8mb4',
  // collation: 'utf8mb4_general_ci',
  acquireTimeout: 3000,
  multipleStatements: true,
})
// Function to fetch data and update database
function formatMAC(macAddress) {
  // Convert to lowercase and replace '-' with ':'
  return macAddress.toUpperCase().replace(/:/g, "-");
}
const scheduleTask = () => {
  //0 * * * * for prod
  //*/15 * * * * * forcheck
  cron.schedule("0 * * * *", async () => {
    const url = "https://31fe2481-2b06-4221-96cc-3032da65960a.relay.vmsproxy.com/rest/v2/devices";
    const client = new DigestClient("devteam@thaiakitech.com", "@dm1nt@Dev", { algorithm: "MD5" });

    try {
      const response = await client.fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const detail = data.map((item) => ({ mac: String(item.id).replace(/[{}]/g, ''), status: item.status == "Online" ? 1 : 0 }));
      pool.getConnection((err, connection) => {
        if (err) {
          console.error("Error getting MySQL connection:", err);
          return;
        }
        detail.forEach((item, idx) => {
          let sql = `
            UPDATE ${db["base"]}.tb_device 
            SET is_active = ${mysql.escape(item.status)}
            WHERE mac_address = ${mysql.escape(item.mac)}; 
          `;
          connection.query(sql, (err, res) => {
            if (err) {
              console.error("Database update failed:", err);
            } else {
            }
          });
        });
        connection.release();
      });
    } catch (error) {
      console.error("Error:", error);
    }
  });
};

module.exports = {
  scheduleTask,
};
