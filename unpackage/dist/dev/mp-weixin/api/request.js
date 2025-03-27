"use strict";
const common_vendor = require("../common/vendor.js");
const env = require("../env.js");
const store_index = require("../store/index.js");
const instance = common_vendor.ajax.create({
  baseURL: env.env.baseURL,
  timeout: 5e4
});
instance.interceptors.request.use(
  (config) => {
    const authStore = store_index.useAuthStore();
    const token = authStore.token;
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    common_vendor.index.__f__("error", "at api/request.js:23", "请求拦截器错误:", error);
    return Promise.reject(error);
  }
);
instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    common_vendor.index.__f__("log", "at api/request.js:34", 1111111111111111e4);
    const authStore = store_index.useAuthStore();
    if (error.response && error.response.status === 401) {
      authStore.logout();
      common_vendor.index.showToast({
        title: "登录已过期，请重新登录",
        icon: "none"
      });
    }
    common_vendor.index.__f__("error", "at api/request.js:45", "响应拦截器错误:", error);
    return Promise.reject(error);
  }
);
exports.instance = instance;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/request.js.map
