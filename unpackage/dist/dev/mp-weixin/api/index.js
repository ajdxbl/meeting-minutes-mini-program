"use strict";
const api_request = require("./request.js");
const listAiTask = (params) => {
  return api_request.instance.get("/business/aiTask/list", params);
};
exports.listAiTask = listAiTask;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/index.js.map
