const cron = require("node-cron");
const DigestClient = require("digest-fetch");
const { v4: uuidv4 } = require("uuid");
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

const scheduleTask = () => {
  //0 * * * * for prod
  //*/15 * * * * * forcheck
  //*/1 * * * * schedule a task to run every 1 minutes
  cron.schedule("*/1 * * * *", async () => {
    const url = "https://31fe2481-2b06-4221-96cc-3032da65960a.relay.vmsproxy.com/rest/v2/devices";
    const client = new DigestClient("devteam@thaiakitech.com", "@dm1nt@Dev", { algorithm: "MD5" });
    
    try {
      const response = await client.fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const detail = data.map((item) => ({ mac: String(item.id).replace(/[{}]/g, ""), status: item.status == "Online" ? 1 : 0 }));
      pool.getConnection((err, connection) => {
        if (err) {
          console.error("Error getting MySQL connection:", err);
          return;
        }
        detail.forEach((item, idx) => {
          let sql = `
            SELECT mac_address, is_active, latitude, longtitude, device_name FROM ${db["base"]}.tb_device 
            WHERE mac_address = ${mysql.escape(item.mac)}; 
          `;
          connection.query(sql, (err, res) => {
            if (err) {
              console.error("Database failed:", err);
            } else {
              const filterOffline = res.filter((res) => item.mac === res.mac_address && res.is_active === 1 && item.status === 0);
              const filterOnline = res.filter((res) => item.mac === res.mac_address && res.is_active === 0 && item.status === 1);
              if (filterOffline.length > 0) {
                const history_offline_table_uuid = uuidv4();
                let sqlInsert = `
                INSERT INTO ${db["base"]}.tb_history_offline
                SET 
                  history_offline_table_uuid = ${mysql.escape(history_offline_table_uuid)},
                  mac_address = ${mysql.escape(filterOffline[0].mac_address)},
                  offline_date = now();
              `;
                let sqlUpdate = `
                UPDATE ${db["base"]}.tb_device 
                SET is_active = ${mysql.escape(item.status)}
                WHERE mac_address = ${mysql.escape(filterOffline[0].mac_address)};
              `;
                connection.query(sqlInsert, (err, sqlInsert) => {
                  if (err) {
                    console.error("Database Create History Offline Failed:", err);
                  } else {
                    connection.query(sqlUpdate, (err, resUpdate) => {
                      if (err) {
                        console.error("Database Update Device Failed:", err);
                      } else {
                      }
                    });
                  }
                });
              } 
              else if (filterOnline.length > 0) {
                let sqlUpdateHistory = `
                UPDATE ${db["base"]}.tb_history_offline
                SET 
                  online_date = now()
                  WHERE mac_address = ${mysql.escape(filterOnline[0].mac_address)} AND online_date IS NULL;
              `;
                let sqlUpdateDevice = `
                UPDATE ${db["base"]}.tb_device 
                SET is_active = ${mysql.escape(item.status)}
                WHERE mac_address = ${mysql.escape(filterOnline[0].mac_address)};
            `;
                connection.query(sqlUpdateHistory, (err, sqlUpdateHistory) => {
                  if (err) {
                    console.error("Database Update History Offline Failed:", err);
                  } else {
                    connection.query(sqlUpdateDevice, (err, sqlUpdateDevice) => {
                      if (err) {
                        console.error("Database Update Device Offline Failed:", err);
                      } else {
                      }
                    });
                  }
                });
              }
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
