const { HistoryOfflineService, } = require('../../services')

const Task = function (task) {
    this.task = task.task
}

Task.getHistoryOfflineBy = (req, res) => req.useConnection(async (connection, success, error) => {
    try {
        const result = await HistoryOfflineService.getHistoryOfflineBy(req.body, connection)
        success(result)
    } catch (err) {
        error(err)
    }
})

Task.getHistoryOfflineById = (req, res) => req.useConnection(async (connection, success, error) => {
    try {
        const result = await HistoryOfflineService.getHistoryOfflineById(req.body, connection)
        success(result)
    } catch (err) {
        error(err)
    }
})

Task.updateHistoryOfflineById = (req, res) => req.useTransaction(async (connection, success, error) => {
    try {
        await HistoryOfflineService.updateHistoryOfflineById(req.body, connection)
        success()
    } catch (err) {
        error(err)
    }
})
Task.insertHistoryOffline = (req, res) => req.useTransaction(async (connection, success, error) => {
    try {
        await HistoryOfflineService.insertHistoryOffline(req.body, connection)
        success()
    } catch (err) {
        error(err)
    }
})
Task.deleteHistoryOfflineById = (req, res) => req.useTransaction(async (connection, success, error) => {
    try {
        await HistoryOfflineService.deleteHistoryOfflineById(req.body, connection)
        success()
    } catch (err) {
        error(err)
    }
})


module.exports = Task