"use strict";
const common_vendor = require("../common/vendor.js");
const env = require("../env.js");
const store_index = require("../store/index.js");
const utils_errorCode = require("../utils/errorCode.js");
const utils_crypto = require("../utils/crypto.js");
const utils_jsencrypt = require("../utils/jsencrypt.js");
const encryptHeader = "encrypt-key";
const instance = common_vendor.ajax.create({
  baseURL: env.envConfig.baseURL,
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
        "clientid": env.envConfig.VITE_APP_CLIENT_ID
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
    const code = res.data.code || HttpStatus.SUCCESS;
    utils_errorCode.errorCode[code] || res.data.msg || utils_errorCode.errorCode["default"];
    const data = res.data;
    if (data && data.code == 401) {
      common_vendor.index.showToast({
        icon: "error",
        title: "请重新登录！"
      });
      return;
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
