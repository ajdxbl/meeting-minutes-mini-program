"use strict";
const common_vendor = require("../common/vendor.js");
const env = require("../env.js");
const store_index = require("../store/index.js");
const utils_errorCode = require("../utils/errorCode.js");
const utils_crypto = require("../utils/crypto.js");
const utils_jsencrypt = require("../utils/jsencrypt.js");
const utils_auth = require("../utils/auth.js");
const utils_auth = require("../utils/auth.js");
const encryptHeader = "encrypt-key";
const instance = common_vendor.ajax.create({
  baseURL: env.env.baseURL,
  header: {
    // Authorization: `Bearer ${store.state.userInfo.token}`,
    post: {
      "Content-Type": "application/json"
    }
  },
  timeout: 72e5
});
instance.interceptors.request.use(
  (config) => {
    var _a;
    const authStore = store_index.useAuthStore();
    const token = authStore.userInfo.token;
    const isEncrypt = ((_a = config.header) == null ? void 0 : _a.isEncrypt) == true;
    if (token) {
      config.header = {
        ...config.header,
        "Authorization": `Bearer ${token}`,
        "clientid": env.env.VITE_APP_CLIENT_ID
      };
    }
    {
      if (isEncrypt && (config.method == "POST" || config.method == "PUT")) {
        const aesKey = utils_crypto.generateAesKey();
        config.header[encryptHeader] = utils_jsencrypt.encrypt(utils_crypto.encryptBase64(aesKey));
        config.data = typeof config.data == "object" ? utils_crypto.encryptWithAes(JSON.stringify(config.data), aesKey) : utils_crypto.encryptWithAes(config.data, aesKey);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
instance.interceptors.response.use(
  (res) => {
    const getCurrentRoute = () => {
      try {
        const pages = getCurrentPages && getCurrentPages();
        const current = pages && pages.length ? pages[pages.length - 1] : null;
        return current && current.route ? current.route : "";
      } catch (e) {
        return "";
      }
    };
    const code = res.data.code || 200;
    utils_errorCode.errorCode[code] || res.data.msg || utils_errorCode.errorCode["default"];
    const data = res.data;
    if (data && data.code == 401) {
      const currentRoute = getCurrentRoute();
      const skipAuthRedirect = !!(res && res.config && (res.config.skipAuthRedirect === true || res.config.header && res.config.header.skipAuthRedirect === true));
      const shouldRedirectToLogin = !skipAuthRedirect && currentRoute !== "pages/home/index";
      const authStore = store_index.useAuthStore();
      const hadToken = !!(authStore && authStore.userInfo && authStore.userInfo.token);
      authStore.logined = false;
      authStore.userInfo = {};
      authStore.userId = "";
      common_vendor.index.setStorageSync("isLogined", false);
      common_vendor.index.removeStorageSync("loginMethod");
      common_vendor.index.removeStorageSync("loginInfo");
      common_vendor.index.removeStorageSync("wxBound");
      utils_auth.removeToken();
      if (hadToken) {
        common_vendor.index.showToast({
          icon: "none",
          title: shouldRedirectToLogin ? "登录已过期，请重新登录" : "登录已过期，可继续体验"
        });
      }
      if (shouldRedirectToLogin) {
        setTimeout(() => {
          common_vendor.index.reLaunch({
            url: "/pages/login"
          });
        }, 1500);
      }
      return Promise.reject(new Error("token expired"));
    }
    return res;
  },
  (error) => {
    common_vendor.index.showToast({
      title: "error"
    });
    return error;
  }
);
exports.instance = instance;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/request.js.map
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/request.js.map
