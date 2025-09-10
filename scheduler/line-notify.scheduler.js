const cron = require("node-cron");
const mysql = require("mysql");
const connected_pool = require("../configs/databases");
const db = require("../configs/db.json");
const axios = require("axios");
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

//PiQxhYjI1d6T3oDi3rzvhFqhjhX0yZQEeWf0Zt8zO9H
// const notifyLine = async (data) => {
//   try {
//     const res = await axios({
//       method: "POST",
//       url: "https://notify-api.line.me/api/notify",
//       headers: {
//         "Content-Type": "application/x-www-form-urlencoded",
//         Authorization: `Bearer pBFB9ylvsLLCcWNqHHUd88ukv8oRCvsPj3hTw4omo8Q`, //token line
//       },
//       data: "message=" + data,
//     });
//   } catch (err) {
//     console.log(err);
//   }
// };

// const TELEGRAM_BOT_TOKEN = "7430245379:AAG_KUlwnNgP6XPJ8rXsJ11xQrZYx7kMzMs";
// const TELEGRAM_CHAT_ID = "-1002654097811";

const TELEGRAM_BOT_TOKEN = "7732148116:AAEIuREIV6XKpRnAyNyZ-0CLQM-JIwiszP4";
// const TELEGRAM_CHAT_ID = "8038247009";
const TELEGRAM_CHAT_ID = "-4748898838";

const notifyTelegram = async (message) => {
  try {
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      chat_id: TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: "HTML",
    });
  } catch (err) {
    console.error("Telegram error:", err.response?.data || err.message);
  }
};

const formatThaiDate = (dateString) => {
  if (!dateString) return "-";

  const date = new Date(dateString);

  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = (date.getFullYear() + 543).toString();

  const time = date.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${day}/${month}/${year} ${time}`;
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sendMessagesSequentially = async (messages) => {
  for (const message of messages) {
    await notifyTelegram(message);
    await delay(1550);
  }
};

const scheduleTask = () => {
  //0 * * * * for prod
  //*/15 * * * * * forcheck
  //0 9 * * * run task every 9AM
  cron.schedule("0 9 * * *", async () => {
    try {
      let currentDate = new Date().toLocaleDateString("th-TH");
      pool.getConnection((err, connection) => {
        if (err) {
          console.error("Error getting MySQL connection:", err);
          return;
        }
        let sql = `
            SELECT tb3.site_name, tb2.device_name, tb2.latitude, tb2.longtitude, tb1.offline_date
            FROM ${db["base"]}.tb_history_offline AS tb1
            LEFT JOIN ${db["base"]}.tb_device AS tb2 ON tb2.mac_address = tb1.mac_address
            LEFT JOIN ${db["base"]}.tb_site AS tb3 ON tb3.site_table_uuid = tb2.site_table_uuid 
            WHERE tb1.online_date IS NULL
            ORDER BY tb1.offline_date ASC; 
          `;
        connection.query(sql, (err, res) => {
          if (err) {
            console.error("Database failed:", err);
          } else {
            // if (res.length > 0) {
            //   res.forEach((item, idx) => {
            //     const text = `แจ้งเตือนกล้องออฟไลน์ประจำวันที่ ${currentDate}
            //   ไซต์: ${item.site_name || "-"}
            //   กล้อง: ${item.device_name || "-"}
            //   พิกัด: ${item.latitude || "-"}, ${res[0].longtitude || "-"}
            //   วันที่ออฟไลน์: ${formatThaiDate(item.offline_date)}`;
            //     sendMessagesSequentially(text);
            //   });
            // } else {
            //   const text = `แจ้งเตือนกล้องออฟไลน์ประจำวันที่ ${currentDate}
            //   ไม่มีกล้องออฟไลน์`;
            //   notifyTelegram(text);
            // }
            if (res.length > 0) {
              const messages = res.map((item) => {
                return `แจ้งเตือนกล้องออฟไลน์ประจำวันที่ ${currentDate}\n     ไซต์: ${item.site_name || "-"}\n     กล้อง: ${item.device_name || "-"}\n     พิกัด: ${item.latitude || "-"}, ${item.longtitude || "-"}\n     วันที่ออฟไลน์: ${formatThaiDate(item.offline_date)}`;
                      });
              sendMessagesSequentially(messages);
            } else {
              const text = `แจ้งเตือนกล้องออฟไลน์ประจำวันที่ ${currentDate}\n     ไม่มีกล้องออฟไลน์`;
              notifyTelegram(text);
            }
          }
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
