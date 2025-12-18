import { defineStore } from 'pinia';
import { getToken, saveToken, removeToken } from '@/utils/auth';
import { wxLogin, getRouters, getInfo, login, loginOut } from '@/api/login.js';
import env from '@/env'
import { clearCurrentTeamId } from '@/utils/team.js'

// 定义一个 store
export const useAuthStore = defineStore('auth', {
  // 状态
  state: () => ({
    logined: false,
    userInfo: {
      token: getToken()
    },
    // 群聊选择用户
    chatUsers: [],
    userId:uni.getStorageSync("loginInfo")?uni.getStorageSync("loginInfo").user.userId:''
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
	async wxLogind (e, openidCode) {
	  const pendingInviterUserId = uni.getStorageSync('pendingInviterUserId');
	  const wxLoginParams = { 'xcxCode': e, 'code': openidCode,'clientId': env.VITE_APP_CLIENT_ID, 'grantType':"xcx", "tenantId": "000000" };
	  if (pendingInviterUserId) {
		wxLoginParams.inviterUserId = pendingInviterUserId;
	  }
	  const { data: { code, data, msg } } = await wxLogin(wxLoginParams);
	  if (code !== 200) {
		uni.showToast({ title: msg, icon: 'none' });
		return;
	  }
	  if (data && data.access_token) {
      this.logined = true;
      this.userInfo.token = await data.access_token;
      uni.setStorageSync('isLogined', true);
	  uni.setStorageSync('loginMethod', 'wx');
	  saveToken(data.access_token)
      await this.getInfoData();
      uni.showToast({ title: '登录成功', icon: 'none' });
	  clearCurrentTeamId();
	  if (pendingInviterUserId) {
		uni.removeStorageSync('pendingInviterUserId');
	  }
	  const pendingInviteCode = uni.getStorageSync('pendingInviteCode');
	  if (pendingInviteCode) {
		uni.removeStorageSync('pendingInviteCode');
		setTimeout(() => {
		  uni.redirectTo({
			url: `/pages/info/detail?code=${encodeURIComponent(pendingInviteCode)}`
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
	async Logind (e, openidCode) {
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
		await this.getInfoData();
		uni.showToast({ title: '登录成功', icon: 'none' });
		clearCurrentTeamId();
		const pendingInviteCode = uni.getStorageSync('pendingInviteCode');
		if (pendingInviteCode) {
		  uni.removeStorageSync('pendingInviteCode');
		  setTimeout(() => {
			uni.redirectTo({
			  url: `/pages/info/detail?code=${encodeURIComponent(pendingInviteCode)}`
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
		const { data } = await getInfo();
		if (data.code == 200) {
			uni.setStorageSync("loginInfo", data.data);
			this.userId = data.data.user.userId;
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