import { defineStore } from 'pinia';
import { getToken, saveToken, removeToken } from '../utils/auth';

// 定义一个 store
export const useAuthStore = defineStore('auth', {
  // 状态
  state: () => ({
    logined: false,
    userInfo: {
      token: getToken(),
	  userId:''
    },
    // 群聊选择用户
    chatUsers: [],
	userId:''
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
      // console.log(userInfo, 'userinfo set')
      this.logined = true;
      this.userInfo.token = userInfo.token;
	  this.userInfo.userId = userInfo.userId;
      uni.setStorageSync('isLogined', true);
      saveToken(userInfo.token);
    },
    logout() {
      this.logined = false;
      uni.setStorageSync('isLogined', false);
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