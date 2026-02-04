"use strict";
const common_vendor = require("../common/vendor.js");
const tokenKey = "jyToken";
const getToken = () => {
  let token = "";
  try {
    token = common_vendor.index.getStorageSync(tokenKey);
  } catch (e) {
  }
  return token;
};
const saveToken = (value) => {
  try {
    common_vendor.index.setStorageSync(tokenKey, value);
    return true;
  } catch (e) {
    return false;
  }
};
const removeToken = () => {
  try {
    common_vendor.index.removeStorageSync(tokenKey);
  } catch (e) {
  }
};
exports.getToken = getToken;
exports.removeToken = removeToken;
exports.saveToken = saveToken;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/auth.js.map
