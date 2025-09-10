const { authJwt } = require("../../middlewares")
const express = require("express")
const app = express()
const fs = require("fs")
const { AttachmentController,DeviceController, SiteController, HistoryOfflineController } = require("../../controllers")

module.exports = function (app) {
  //attachment
  app.post("/attachment/getAttachmentBy", authJwt.verifyToken, AttachmentController.getAttachmentBy)
  app.post("/attachment/getAttachmentById", authJwt.verifyToken, AttachmentController.getAttachmentById)
  app.post("/attachment/getAttachmentByRefId", authJwt.verifyToken, AttachmentController.getAttachmentByRefId)
  app.post("/attachment/insertAttachment", authJwt.verifyToken, AttachmentController.insertAttachment)
  app.post("/attachment/updateAttachmentById", authJwt.verifyToken, AttachmentController.updateAttachmentById)
  app.post("/attachment/updateAttachmentByRefId", authJwt.verifyToken, AttachmentController.updateAttachmentByRefId)
  app.post("/attachment/deleteAttachmentById", authJwt.verifyToken, AttachmentController.deleteAttachmentById)

  app.post("/device/getDeviceBy", authJwt.verifyToken, DeviceController.getDeviceBy)
  app.post("/device/getDeviceById", authJwt.verifyToken, DeviceController.getDeviceById)
  app.post("/device/insertDevice", authJwt.verifyToken, DeviceController.insertDevice)
  app.post("/device/updateDeviceById", authJwt.verifyToken, DeviceController.updateDeviceById)
  app.post("/device/deleteDeviceById", authJwt.verifyToken, DeviceController.deleteDeviceById)
  app.post("/device/getDeviceBySite", authJwt.verifyToken, DeviceController.getDeviceBySite)
  app.post("/device/getDeviceByCameraId",  authJwt.verifyToken, DeviceController.getDeviceByCameraId)

  app.post("/site/getSiteBy", authJwt.verifyToken, SiteController.getSiteBy)
  app.post("/site/getSiteById", authJwt.verifyToken, SiteController.getSiteById)
  app.post("/site/insertSite", authJwt.verifyToken, SiteController.insertSite)
  app.post("/site/updateSiteById", authJwt.verifyToken, SiteController.updateSiteById)
  app.post("/site/deleteSiteById", authJwt.verifyToken, SiteController.deleteSiteById)

  app.post("/history-offline/getHistoryOfflineBy", authJwt.verifyToken, HistoryOfflineController.getHistoryOfflineBy)

}
