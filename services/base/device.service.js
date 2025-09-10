const axios = require("axios");
const md5 = require("md5");
const btoa = require("btoa");

const { DeviceModel, SiteModel } = require("../../models");

const Task = function (task) {
  this.task = task.task;
};

Task.getDeviceBy = (data, connection) => DeviceModel.getDeviceBy(data, connection);
Task.getDeviceById = (data, connection) => DeviceModel.getDeviceById(data, connection);
Task.insertDevice = (data, connection) => DeviceModel.insertDevice(data, connection);
Task.updateDeviceById = (data, connection) => DeviceModel.updateDeviceById(data, connection);
Task.deleteDeviceById = (data, connection) => DeviceModel.deleteDeviceById(data, connection);
Task.getDeviceBySite = async (data, connection) => {
  const site = await SiteModel.getSiteBy(data, connection);
  const device = await DeviceModel.getDeviceBy(data, connection);
  const mergedData = await site.data.map((site) => {
    const deviceData = device.data.filter((device) => device.site_table_uuid === site.site_table_uuid);
    const offlineCount = deviceData.reduce((count, device) => (device.is_active === 0 ? count + 1 : count), 0);

    return {
      ...site,
      offline: offlineCount > 0 ? true : false,
      offlineCount,
      deviceData: deviceData ?? null,
    };
  });
  return mergedData;
};

Task.getDeviceByCameraId = async (data, connection) => {
  const deviceId = data.camera_id;
  const username = "devteam@thaiakitech.com";
  const password = "@dm1nt@Dev";
  const maxRetries = 3;
  const retryDelay = 2000;
  const url = "https://31fe2481-2b06-4221-96cc-3032da65960a.relay.vmsproxy.com";

  const fetchNonceWithRetry = async (retryCount = 0) => {
    try {
      const response = await axios.get(`${url}/api/getNonce`, { withCredentials: true });
      return response.data.reply; // Expecting response with realm and nonce
    } catch (error) {
      if (error.response && error.response.status === 503 && retryCount < maxRetries) {
        console.warn(`503 error, retrying... (${maxRetries - retryCount} retries left)`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
        return fetchNonceWithRetry(retryCount + 1);
      } else {
        console.error("Error generating key:", error);
        throw error;
      }
    }
  };

  const generateVideoUrl = (authKey, deviceId, serverAddress) => {
    return `${serverAddress}/media/${deviceId}.webm?lo&auth=${authKey}`;
  };

  try {
    const { realm, nonce } = await fetchNonceWithRetry();
    
    // Step 1: Generate the MD5 digest of the username, realm, and password
    const digest = md5(`${username}:${realm}:${password}`);
    
    // Step 2: Generate the HA2 hash for the GET method (simplified HA2)
    const partialHa2 = md5("GET:"); 
    const simplifiedHa2 = md5(`${digest}:${nonce}:${partialHa2}`);
    
    // Step 3: Create the base64-encoded authKey
    const authKey = btoa(`${username}:${nonce}:${simplifiedHa2}`);
    
    // Generate and return the video URL
    return { link_camera: generateVideoUrl(authKey, deviceId, url) };
    
  } catch (error) {
    console.error("Failed to generate key after retries:", error);
    return { error: "Failed to generate key after retries" };
  }
};

module.exports = Task;
