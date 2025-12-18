"use strict";
const common_vendor = require("../common/vendor.js");
const utils_auth = require("../utils/auth.js");
const api_login = require("../api/login.js");
const env = require("../env.js");
const utils_team = require("../utils/team.js");
const useAuthStore = common_vendor.defineStore("auth", {
  // 状态
  state: () => ({
    logined: false,
    userInfo: {
      token: utils_auth.getToken()
    },
    // 群聊选择用户
    chatUsers: [],
    userId: common_vendor.index.getStorageSync("loginInfo") ? common_vendor.index.getStorageSync("loginInfo").user.userId : ""
  }),
  // 获取器
  // getters: {
  //   token: (state) => state.userInfo.token,
  //   userInfo: (state) => state.userInfo,
  //   logined: (state) => state.logined,
  //   chatUsers: (state) => state.chatUsers
  // },
  // 动作
  actions: {
    // 微信登录
    async wxLogind(e, openidCode) {
      const pendingInviterUserId = common_vendor.index.getStorageSync("pendingInviterUserId");
      const wxLoginParams = { "xcxCode": e, "code": openidCode, "clientId": env.env.VITE_APP_CLIENT_ID, "grantType": "xcx", "tenantId": "000000" };
      if (pendingInviterUserId) {
        wxLoginParams.inviterUserId = pendingInviterUserId;
      }
      const { data: { code, data, msg } } = await api_login.wxLogin(wxLoginParams);
      if (code !== 200) {
        common_vendor.index.showToast({ title: msg, icon: "none" });
        return;
      }
      if (data && data.access_token) {
        this.logined = true;
        this.userInfo.token = await data.access_token;
        common_vendor.index.setStorageSync("isLogined", true);
        common_vendor.index.setStorageSync("loginMethod", "wx");
        utils_auth.saveToken(data.access_token);
        await this.getInfoData();
        common_vendor.index.showToast({ title: "登录成功", icon: "none" });
        utils_team.clearCurrentTeamId();
        if (pendingInviterUserId) {
          common_vendor.index.removeStorageSync("pendingInviterUserId");
        }
        const pendingInviteCode = common_vendor.index.getStorageSync("pendingInviteCode");
        if (pendingInviteCode) {
          common_vendor.index.removeStorageSync("pendingInviteCode");
          setTimeout(() => {
            common_vendor.index.redirectTo({
              url: `/pages/info/detail?code=${encodeURIComponent(pendingInviteCode)}`
            });
          }, 600);
          return;
        }
        setTimeout(() => {
          common_vendor.index.switchTab({
            url: "/pages/home/index"
          });
        }, 1e3);
      }
    },
    // 微信登录
    async Logind(e, openidCode) {
      const { data: { code, data, msg } } = await api_login.wxLogin(e);
      if (code !== 200) {
        common_vendor.index.showToast({ title: msg, icon: "none" });
        return;
      }
      if (data && data.access_token) {
        this.logined = true;
        this.userInfo.token = data.access_token;
        common_vendor.index.setStorageSync("isLogined", true);
        common_vendor.index.setStorageSync("loginMethod", "password");
        utils_auth.saveToken(data.access_token);
        await this.getInfoData();
        common_vendor.index.showToast({ title: "登录成功", icon: "none" });
        utils_team.clearCurrentTeamId();
        const pendingInviteCode = common_vendor.index.getStorageSync("pendingInviteCode");
        if (pendingInviteCode) {
          common_vendor.index.removeStorageSync("pendingInviteCode");
          setTimeout(() => {
            common_vendor.index.redirectTo({
              url: `/pages/info/detail?code=${encodeURIComponent(pendingInviteCode)}`
            });
          }, 600);
          return;
        }
        setTimeout(async () => {
          common_vendor.index.switchTab({
            url: "/pages/home/index",
            success: () => {
              common_vendor.index.$emit("refreshHomeList", true);
              common_vendor.index.$emit("refreshList", true);
            }
          });
        }, 1e3);
      }
    },
    async getInfoData() {
      const { data } = await api_login.getInfo();
      if (data.code == 200) {
        common_vendor.index.setStorageSync("loginInfo", data.data);
        this.userId = data.data.user.userId;
      }
    },
    login(userInfo) {
      this.logined = true;
      this.userInfo.token = userInfo.token;
      common_vendor.index.setStorageSync("isLogined", true);
      common_vendor.index.setStorageSync("loginMethod", "password");
      utils_auth.saveToken(userInfo.token);
    },
    async logout() {
      await api_login.loginOut();
      common_vendor.index.showToast({ title: "退出成功", icon: "none" });
      this.logined = false;
      common_vendor.index.setStorageSync("isLogined", false);
      common_vendor.index.removeStorageSync("loginMethod");
      common_vendor.index.removeStorageSync("wxBound");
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
