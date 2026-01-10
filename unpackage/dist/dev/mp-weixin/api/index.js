"use strict";
const api_request = require("./request.js");
const listAiTask = (params) => {
  return api_request.instance.get("/business/aiTask/list", params);
};
const getAiTask = (params) => {
  return api_request.instance.get(`/business/aiTask/${params}`);
};
const delAiTask = (params) => {
  return api_request.instance.delete(`/business/aiTask/${params}`);
};
const updateAiTask = (params) => {
  return api_request.instance.put("/business/aiTask", params);
};
const cancelAiTask = (params) => {
  return api_request.instance.put(`/business/aiTask/cancel/${params}`);
};
const getmeetingSegment = (params) => {
  return api_request.instance.get(`/business/meetingSegment/list`, params);
};
const putmeetingSegment = (params) => {
  return api_request.instance.put(`/business/meetingSegment/list`, params);
};
const listMeetingFile = (params) => {
  return api_request.instance.get("/business/meetingFile/list", params);
};
const deleteMeetingFile = (fileIds) => {
  return api_request.instance.delete(`/business/meetingFile/${fileIds}`);
};
const checkDailyUploadLimit = () => {
  return api_request.instance.get("/business/meeting/checkDailyUploadLimit");
};
const listSystemNotice = (params) => {
  return api_request.instance.get("/system/notice/list", params);
};
exports.cancelAiTask = cancelAiTask;
exports.checkDailyUploadLimit = checkDailyUploadLimit;
exports.delAiTask = delAiTask;
exports.deleteMeetingFile = deleteMeetingFile;
exports.getAiTask = getAiTask;
exports.getmeetingSegment = getmeetingSegment;
exports.listAiTask = listAiTask;
exports.listMeetingFile = listMeetingFile;
exports.listSystemNotice = listSystemNotice;
exports.putmeetingSegment = putmeetingSegment;
exports.updateAiTask = updateAiTask;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/index.js.map
