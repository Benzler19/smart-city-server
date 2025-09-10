const db = require("../../configs/db.json")
const { v4: uuidv4 } = require("uuid")
const Task = function (task) {
  this.task = task.task
  this.status = task.status
  this.created_at = new Date()
}
Task.getDeviceBy = function getDeviceBy(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `
                SELECT tb1.device_table_uuid, tb1.device_name, tb1.latitude, tb1.longtitude, tb1.mac_address, tb1.site_table_uuid, tb1.is_active
                FROM ${db["base"]}.tb_device AS tb1
                WHERE true 
                ORDER BY tb1.device_name ASC`
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: res, require: true })
      }
    })
  })
}

Task.getDeviceById = function getDeviceById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `SELECT *
                FROM ${db["base"]}.tb_device
                WHERE device_table_uuid = ${connection.escape(data.device_table_uuid)} 
                `
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: res, require: true })
      }
    })
  })
}

Task.getDeviceByRefId = function getDeviceByRefId(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `SELECT *
                FROM ${db["base"]}.tb_device
                WHERE ref_id = ${connection.escape(data.ref_id)} 
                `
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: res, require: true })
      }
    })
  })
}

Task.insertDevice = function insertDevice(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = ""
    let device_table_uuid = uuidv4()
    sql += `INSERT INTO ${db["base"]}.tb_device SET
                  device_table_uuid = ${connection.escape(device_table_uuid)},
                  device_name = ${connection.escape(data.device_name)},
                  latitude = ${connection.escape(data.latitude)},
                  longtitude = ${connection.escape(data.longtitude)},
                  mac_address =  ${connection.escape(data.mac_address)},
                  is_active = ${connection.escape(data.is_active)}
    `
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: { insertId: device_table_uuid }, require: true })
      }
    })
  })
}

Task.updateDeviceById = function updateDeviceById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `UPDATE  ${db["base"]}.tb_device SET
                  device_name = ${connection.escape(data.device_name)},
                  latitude = ${connection.escape(data.latitude)},
                  longtitude = ${connection.escape(data.longtitude)},
                  mac_address =  ${connection.escape(data.mac_address)}
                 WHERE device_id = ${connection.escape(data.device_id)}`
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: res, require: true })
      }
    })
  })
}

Task.deleteDeviceById = function deleteDeviceById(data, connection) {
  return new Promise((resolve, reject) => {
    let sql = `
    DELETE FROM ${db["base"]}.tb_device WHERE device_table_uuid = ${connection.escape(data.device_table_uuid)}`
    connection.query(sql, (err, res) => {
      if (err) {
        reject({ data: [], require: false, err: err })
      } else {
        resolve({ data: res, require: true })
      }
    })
  })
}

module.exports = Task
