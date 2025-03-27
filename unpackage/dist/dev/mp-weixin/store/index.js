"use strict";
const common_vendor = require("../common/vendor.js");
const utils_auth = require("../utils/auth.js");
const useAuthStore = common_vendor.defineStore("auth", {
  // 状态
  state: () => ({
    logined: false,
    userInfo: {
      token: utils_auth.getToken(),
      userId: ""
    },
    // 群聊选择用户
    chatUsers: [],
    userId: ""
  }),
  // 获取器
  getters: {
    token: (state) => state.userInfo.token,
    userInfo: (state) => state.userInfo,
    logined: (state) => state.logined,
    chatUsers: (state) => state.chatUsers,
    userId: (state) => state.userId
  },
  // 动作
  actions: {
    login(userInfo) {
      this.logined = true;
      this.userInfo.token = userInfo.token;
      this.userInfo.userId = userInfo.userId;
      common_vendor.index.setStorageSync("isLogined", true);
      utils_auth.saveToken(userInfo.token);
    },
    logout() {
      this.logined = false;
      common_vendor.index.setStorageSync("isLogined", false);
      this.userInfo = {};
      utils_auth.removeToken();
    },
    setChatUsers(userIds) {
      this.chatUsers = userIds;
    },
    clearChatUsers() {
      this.chatUsers = [];
    }
  }
});
exports.useAuthStore = useAuthStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/index.js.map
