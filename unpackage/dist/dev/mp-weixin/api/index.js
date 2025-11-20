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
exports.cancelAiTask = cancelAiTask;
exports.delAiTask = delAiTask;
exports.getAiTask = getAiTask;
exports.listAiTask = listAiTask;
exports.updateAiTask = updateAiTask;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/index.js.map
