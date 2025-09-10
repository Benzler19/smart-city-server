const cameraScheduler = require('./camera.scheduler');
const historyOffline = require('./history.offline.scheduler');
const lineNotify = require('./line-notify.scheduler');

const initSchedulers = () => {
  // cameraScheduler.scheduleTask();
  historyOffline.scheduleTask();
  lineNotify.scheduleTask();
};

module.exports = {
  initSchedulers,
};
