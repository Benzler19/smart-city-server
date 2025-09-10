// Models/base/room.service.js
const { HistoryOfflineModel } = require("../../models")

const Task = function (task) {
  this.task = task.task
}

Task.getHistoryOfflineBy = (data, connection) => HistoryOfflineModel.getHistoryOfflineBy(data, connection)
Task.getHistoryOfflineById = (data, connection) => HistoryOfflineModel.getHistoryOfflineById(data, connection)
Task.insertHistoryOffline = (data, connection) => HistoryOfflineModel.insertHistoryOffline(data, connection)
Task.updateHistoryOfflineById = (data, connection) => HistoryOfflineModel.updateHistoryOfflineById(data, connection)
Task.deleteHistoryOfflineById = (data, connection) => HistoryOfflineModel.deleteHistoryOfflineById(data, connection)
module.exports = Task
