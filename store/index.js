import { defineStore } from 'pinia';
import { getTokenAsync, saveToken, removeToken } from '@/utils/auth';
import { wxLogin, getRouters, getInfo, login, loginOut } from '@/api/login.js';
import env from '@/env'
import { clearCurrentTeamId } from '@/utils/team.js'

// 定义一个 store
export const useAuthStore = defineStore('auth', {
  // 状态
  state: () => ({
    logined: false,
    userInfo: {
      token: ''
    },
    // 群聊选择用户
    chatUsers: [],
    userId: ''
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
    async initFromStorage() {
      try {
        const [token, loginInfo] = await Promise.all([
          getTokenAsync(),
          new Promise((resolve) => {
            uni.getStorage({
              key: 'loginInfo',
              success: (res) => resolve(res && res.data ? res.data : null),
              fail: () => resolve(null)
            })
          })
        ])
        this.userInfo.token = token || ''
        this.logined = !!token
        this.userId = loginInfo && loginInfo.user && loginInfo.user.userId ? loginInfo.user.userId : ''
      } catch (e) {
        // ignore
      }
    },
    // 微信登录
    async wxLogind(e, openidCode) {
      const pendingInviterUserId = uni.getStorageSync('pendingInviterUserId');
      const wxLoginParams = { 'xcxCode': e, 'code': openidCode, 'clientId': env.VITE_APP_CLIENT_ID, 'grantType': "xcx", "tenantId": "000000" };
      if (pendingInviterUserId) {
        wxLoginParams.inviterUserId = pendingInviterUserId;
      }
      console.log(wxLoginParams)
      const { data: { code, data, msg } } = await wxLogin(wxLoginParams);
      if (code !== 200) {                                     
        uni.showToast({ title: msg, icon: 'none' });
        return;
      }
      if (data && data.access_token) {
        this.logined = true;
        this.userInfo.token = data.access_token;
        uni.setStorageSync('isLogined', true);
        uni.setStorageSync('loginMethod', 'wx');
        saveToken(data.access_token)
        Promise.resolve()
          .then(() => this.getInfoData())
          .catch(() => {});
        uni.showToast({ title: '登录成功', icon: 'none' });
        clearCurrentTeamId();
        if (pendingInviterUserId) {
          uni.removeStorageSync('pendingInviterUserId');
        }
        const pendingInviteCode = uni.getStorageSync('pendingInviteCode');
        if (pendingInviteCode) {
          setTimeout(() => {
            uni.redirectTo({
              url: `/pages/invite/index?from=team&inviteCode=${encodeURIComponent(pendingInviteCode)}`
            });
          }, 600);
          return;
        }
        setTimeout(() => {
          uni.switchTab({
            url:'/pages/home/index'
          });
        }, 1000);
      }
    },
    // 微信登录
    async Logind(e, openidCode) {
      const { data: { code, data, msg } } = await wxLogin(e);

      if (code !== 200) {
        uni.showToast({ title: msg, icon: 'none' });
        return;
      }
      if (data && data.access_token) {
        this.logined = true;
        this.userInfo.token = data.access_token;
        uni.setStorageSync('isLogined', true);
        uni.setStorageSync('loginMethod', 'password');
        saveToken(data.access_token)
        Promise.resolve()
          .then(() => this.getInfoData())
          .catch(() => {});
        uni.showToast({ title: '登录成功', icon: 'none' });
        clearCurrentTeamId();
        const pendingInviteCode = uni.getStorageSync('pendingInviteCode');
        if (pendingInviteCode) {
          setTimeout(() => {
            uni.redirectTo({
              url: `/pages/invite/index?from=team&inviteCode=${encodeURIComponent(pendingInviteCode)}`
            });
          }, 600);
          return;
        }
        setTimeout(async() => {
          uni.switchTab({
            url:'/pages/home/index',
            success: () => {
              uni.$emit('refreshHomeList',true)
              uni.$emit('refreshList',true)
            }
          });
        }, 1000);
      }
    },
    async getInfoData() {
      try {
        const { data } = await getInfo();
        if (data.code == 200) {
          uni.setStorageSync("loginInfo", data.data);
          this.userId = data.data.user.userId;
        }
      } catch (e) {
        // ignore
      }
    },
    login(userInfo) {
      this.logined = true;
      this.userInfo.token = userInfo.token;
      uni.setStorageSync('isLogined', true);
      uni.setStorageSync('loginMethod', 'password');
      saveToken(userInfo.token);
    },
    async logout() {
      const { data } = await loginOut()
      uni.showToast({ title: '退出成功', icon: 'none' })
      this.logined = false;
      uni.setStorageSync('isLogined', false);
      uni.removeStorageSync('loginMethod');
      uni.removeStorageSync('wxBound');
      this.userInfo = {};
      removeToken();
    },
    setChatUsers(userIds) {
      this.chatUsers = userIds;
    },
    clearChatUsers() {
      this.chatUsers = [];
    }
  }
});