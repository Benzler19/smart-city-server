const db = require("../../configs/db.json");
const { v4: uuidv4 } = require("uuid");
const Task = function (task) {
  this.task = task.task;
  this.status = task.status;
  this.created_at = new Date();
};
Task.getHistoryOfflineBy = function getHistoryOfflineBy(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `
                SELECT tb1.history_offline_table_uuid, tb3.site_name, tb2.device_name, tb1.mac_address, tb1.offline_date, tb1.online_date,
                DATE_FORMAT(DATE(tb1.offline_date), '%Y-%m-%d') AS offline_format, DATE_FORMAT(DATE(tb1.offline_date), '%Y-%m') AS offline_month
                FROM ${db["base"]}.tb_history_offline AS tb1
                LEFT JOIN ${db["base"]}.tb_device AS tb2 ON tb2.mac_address = tb1.mac_address
                LEFT JOIN ${db["base"]}.tb_site AS tb3 ON tb3.site_table_uuid = tb2.site_table_uuid
                WHERE true 
                ORDER BY tb1.offline_date DESC`;
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err });
      } else {
        resolve({ data: res, require: true });
      }
    });
  });
};

Task.getHistoryOfflineById = function getHistoryOfflineById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `SELECT *
                FROM ${db["base"]}.tb_history_offline
                WHERE history_offline_table_uuid = ${connection.escape(data.history_offline_table_uuid)} 
                `;
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err });
      } else {
        resolve({ data: res, require: true });
      }
    });
  });
};

Task.insertHistoryOffline = function insertHistoryOffline(data, connection) {
  return new Promise((resolve, reject) => {
    // let sql = ""
    let history_offlice_table_uuid = uuidv4();
    let sql = `INSERT INTO ${db["base"]}.tb_history_offline SET
                history_offline_table_uuid = ${connection.escape(history_offlice_table_uuid)}
                mac_address = ${connection.escape(data.mac_address)},
                offline_date = now(),
    `;
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err });
      } else {
        resolve({ data: { insertId: device_table_uuid }, require: true });
      }
    });
  });
};

Task.updateHistoryOfflineById = function updateHistoryOfflineById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `UPDATE  ${db["base"]}.tb_history_offline SET
                  mac_address = ${connection.escape(data.mac_address)},
                  offline_date = now(),
                 WHERE history_offline_table_uuid = ${connection.escape(data.history_offline_table_uuid)}`;
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err });
      } else {
        resolve({ data: res, require: true });
      }
    });
  });
};

Task.deleteHistoryOfflineById = function deleteHistoryOfflineById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `
    DELETE FROM ${db["base"]}.tb_history_offline WHERE history_offline_table_uuid = ${connection.escape(data.history_offline_table_uuid)}`;
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err });
      } else {
        resolve({ data: res, require: true });
      }
    });
  });
};

module.exports = Task;
