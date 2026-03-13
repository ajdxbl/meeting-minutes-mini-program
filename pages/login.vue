<template>
	<view class="login-page">
		<view class="img-a"></view>
		<view class="login-card">
			<view class="login-brand">
				<view class="login-brand__title">会议听悟</view>
			</view>

			<view v-if="wxLoginFlag" class="login-section">
				<view class="wx-head">
					<view class="wx-head__title">您好，欢迎来到 会议听悟</view>
					<view class="wx-head__desc">授权信息仅用于小程序登录、头像和昵称仅用于展示</view>
				</view>
				<view class="login-actions">
					<button v-if="canWxAuth" class="btn btn-wechat" open-type="getPhoneNumber" @getphonenumber="wxGetPhone">一键登录</button>
					<button v-else class="btn btn-wechat" @tap="ensureAgreement">一键登录</button>
					<button class="btn btn-ghost" @click="wxLoginFlag=false, registerFlag=false">使用账号密码登录</button>
				</view>
				<!-- <view class="login-tips">
					<view class="text-gray">头像和昵称仅用于展示</view>
				</view> -->
			</view>

			<view v-else class="login-section">


				<view class="t-login" v-if="!registerFlag">
					<form class="cl">
						<view class="t-a">
							<text class="txt">账号</text>
							<input type="number" name="phone" placeholder="请输入您的账号" maxlength="11" v-model="phone" />
						</view>
						<view class="t-a">
							<text class="txt">密码</text>
							<input password type="password" name="code" maxlength="18" placeholder="请输入您的密码"
								v-model="pwd" />
						</view>
						<view class="login-form-actions">
							<!-- <button class="btn btn-ghost" @click="goRegister()">去 注 册</button> -->
							<button class="btn btn-primary" @tap="verify()">登 录</button>
							<button v-if="isDev" class="btn btn-ghost" @tap="devQuickLogin">默认账号登录</button>
						</view>
					</form>
				</view>

				<!-- <view class="t-login" v-else>
					<form class="cl">
						<view class="t-a">
							<text class="txt">账号</text>
							<input type="number" name="username" placeholder="请输入您的账号" maxlength="11" v-model="username" />
						</view>
						<view class="t-a">
							<text class="txt">密码</text>
							<input password type="password" name="password" maxlength="18" placeholder="请输入您的密码"
								v-model="password" />
						</view>
						<view class="t-a">
							<text class="txt">确认密码</text>
							<input password type="password" name="repassword" maxlength="18" placeholder="请输入您的密码"
								v-model="repassword" />
						</view>
						<view class="login-form-actions">
							<button class="btn btn-ghost" @click="goRegister()">去 登 录</button>
							<button class="btn btn-primary" @tap="verifyRegister()">注 册</button>
						</view>
					</form>
				</view> -->


				<view class="login-actions login-actions--compact login-switch-wrap">
					<button class="login-switch-btn" @click="wxLoginFlag=true">使用其他方式登录</button>
				</view>
				<view class="t-f"><text>——— 忘记密码，请联系管理员 ———</text></view>
			</view>

			<view class="agreement-wrap" :class="{ 'agreement-wrap--highlight': agreementHighlight }">
				<checkbox-group @change="onAgreeChange">
					<label class="agreement">
						<view class="agreement-checkbox">
							<checkbox value="1" :checked="agreeChecked" />
						</view>
						<view class="agreement-content">
							<text>我已阅读并同意</text>
							<text class="agreement-link" @tap.stop="openAgreement('service')">《用户服务协议》</text>
							<text>和</text>
							<text class="agreement-link" @tap.stop="openAgreement('privacy')">《隐私政策》</text>
						</view>
					</label>
				</checkbox-group>
			</view>
		</view>
	</view>
</template>
<script setup>
	import {
		ref,
		computed,
		onMounted
	} from 'vue';
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import {
		updateClientId
	} from '@/api/user.js';
	import {
		useAuthStore
	} from '@/store/index';
	import {
		getRouters,
		getInfo,
		login,
		register,
		wxLogin
	} from '@/api/login.js';
	import env from '@/env'

	const authStore = useAuthStore();
	const isDev = (() => {
		try {
			if (typeof wx !== 'undefined' && wx.getAccountInfoSync) {
				const info = wx.getAccountInfoSync()
				const v = info && info.miniProgram ? info.miniProgram.envVersion : ''
				return v === 'develop' || v === 'trial'
			}
		} catch (e) {}
		try {
			return (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production')
		} catch (e) {}
		return false
	})()
	const DEV_DEFAULT_PHONE = '15722589097'
	const DEV_DEFAULT_PWD = '123456'
	// 定义响应式数据
	const phone = ref('');
	const pwd = ref('');
	const registerFlag = ref(false)
	const inviteCodeParam = ref('')
	// 定义响应式数据
	const username = ref('');
	const password = ref('');
	const repassword = ref('');
  const wxLoginFlag = ref(true)
	const agreeChecked = ref(false)
	const agreementHighlight = ref(false)
	let agreementHighlightTimer = null
	const canWxAuth = computed(() => {
		return !!agreeChecked.value
	})

	const onAgreeChange = (e) => {
		const values = (e && e.detail && e.detail.value) ? e.detail.value : []
		agreeChecked.value = Array.isArray(values) && values.includes('1')
	}

	const openAgreement = (type) => {
		uni.navigateTo({
			url: `/pages/agreement/index?type=${encodeURIComponent(type)}`
		})
	}

	const triggerAgreementHighlight = () => {
		agreementHighlight.value = true
		if (agreementHighlightTimer) {
			clearTimeout(agreementHighlightTimer)
			agreementHighlightTimer = null
		}
		agreementHighlightTimer = setTimeout(() => {
			agreementHighlight.value = false
			agreementHighlightTimer = null
		}, 1200)
	}

	const ensureAgreement = () => {
		if (!agreeChecked.value) {
			triggerAgreementHighlight()
			uni.showToast({
				title: '请先勾选同意用户服务协议和隐私政策',
				icon: 'none'
			})
			return false
		}

		return true
	}

	// 验证登录信息
	const verify = () => {
		if (!ensureAgreement()) return;
		if (!phone.value) {
			uni.showToast({
				title: '请输入您的账号',
				icon: 'none'
			});
			return;
		}
		// if (!uni.$u.test.mobile(phone.value)) {
		// 	uni.showToast({
		// 		title: '请输入正确账号',
		// 		icon: 'none'
		// 	});
		// 	return;
		// }
		if (!pwd.value) {
			uni.showToast({
				title: '请输入您的密码',
				icon: 'none'
			});
			return;
		}
		submit();
	};

	// 提交登录信息
	const submit = async () => {
		try {
			const loginData = {
				username: phone.value,
				password: pwd.value,
				clientId: env.VITE_APP_CLIENT_ID,
				tenantId: "000000",
				grantType: "password"
			};
			authStore.Logind(loginData)
		} catch (error) {
			console.log(error, 'error');
		}
	};

	const devQuickLogin = () => {
		phone.value = DEV_DEFAULT_PHONE
		pwd.value = DEV_DEFAULT_PWD
		verify()
	}

	const goRegister = () => {
		registerFlag.value = !registerFlag.value
		wxLoginFlag.value = false
		phone.value = ''
		pwd.value = ''
		username.value = ''
		password.value = ''
		repassword.value = ''

	}

	const verifyRegister = () => {
		if (!ensureAgreement()) return;
		if (!username.value) {
			uni.showToast({
				title: '请输入您的账号',
				icon: 'none'
			});
			return;
		}
		// if (!uni.$u.test.mobile(username.value)) {
		// 	uni.showToast({
		// 		title: '请输入正确账号',
		// 		icon: 'none'
		// 	});
		// 	return;
		// }
		if (!password.value) {
			uni.showToast({
				title: '请输入您的密码',
				icon: 'none'
			});
			return;
		}
		if (!repassword.value) {
			uni.showToast({
				title: '请确认您的密码',
				icon: 'none'
			});
			return;
		}
		if (password.value != repassword.value) {
			uni.showToast({
				title: '两次密码输入不一致',
				icon: 'none'
			});
			return;
		}
		registerSub();
	}

	const registerSub = async () => {
		try {
			const pendingInviterUserId = uni.getStorageSync('pendingInviterUserId')
			const loginData = {
				username: username.value,
				password: password.value,
				clientId: env.VITE_APP_CLIENT_ID,
				tenantId: "000000",
				userType: 'xcx_user',
				grantType: "xcx",
			};
			if (pendingInviterUserId) {
				loginData.inviterUserId = pendingInviterUserId
			}
			const {
				data
			} = await register(loginData);
			if (data.code === 200) {
				setTimeout(() => {
					uni.showToast({
						title: '注册成功',
						icon: 'none'
					});
					if (pendingInviterUserId) {
						uni.removeStorageSync('pendingInviterUserId')
					}
					registerFlag.value = !registerFlag.value
				}, 1000)
			}
			if (data.code !== 200) {
				uni.showToast({
					title: data.msg,
					icon: 'none'
				});
				return;
			}
		} catch (error) {
			console.log(error, 'error');
		}
	}

	// 获取微信手机号并登录
	const wxGetPhone = (e) => {
		if (!ensureAgreement()) return;
		uni.login({
			provider: 'weixin',
			success: (res) => {
				if (!e.detail.code) {
					uni.showToast({
						title: '获取手机号失败',
						icon: 'none'
					});
					return;
				}
				authStore.wxLogind(e.detail.code, res.code);
			},
		});
	};


	// 返回上一个页面
	const goBack = () => {
		uni.switchTab({
			url: '/pages/home/index'
		});
	};

	// 页面加载完成后执行
	onLoad((options) => {
		inviteCodeParam.value = (options && options.inviteCode) ? options.inviteCode : ''
		if (inviteCodeParam.value) {
			uni.setStorageSync('pendingInviteCode', inviteCodeParam.value)
		}
	})

	onMounted(() => {
		if (!isDev) return
		// 开发环境默认使用账号密码登录，并自动填充默认账号
		wxLoginFlag.value = false
		phone.value = phone.value || DEV_DEFAULT_PHONE
		pwd.value = pwd.value || DEV_DEFAULT_PWD
	})

</script>
<style>
	.txt {
		font-size: 32rpx;
		font-weight: bold;
		color: #333333;
	}

	.img-a {
		/* width: 100%;
	height: 550rpx; */
		background-image: url("https://www.zxsl.zxmap.cn/zxch-app/2025/07/01/0a610ed8af214e65a62516ad2f866523.png");
		/* background-image: url("https://www.zxsl.zxmap.cn/zxch-app/2025/04/12/5340bccdd11b4904900fc3c5f025bea2.png"); */
		background-size: 100% auto;
		height: 320rpx;
		position: relative;
		z-index: 1;
	}

	.reg {
		font-size: 28rpx;
		color: #fff;
		height: 90rpx;
		line-height: 90rpx;
		border-radius: 50rpx;
		font-weight: bold;
		background: #f5f6fa;
		color: #000000;
		text-align: center;
		margin-top: 30rpx;
	}

	.login-view {
		width: 100%;
		z-index: 2;
		/* height: calc(100vh - 300rpx); */
		position: relative;
		margin-top: -60rpx;
		background-color: #f5f7fb;
		border-radius: 20px 20px 0 0;
		box-shadow: 0 0px 10px #f5f7fb;
		padding-bottom: env(safe-area-inset-bottom);
	}

	.t-login {
		width: 600rpx;
		margin: 0 auto;
		font-size: 28rpx;
		padding-top: 80rpx;
	}

	.t-login button {
		font-size: 28rpx;
		background: #2796f2;
		color: #fff;
		/* height: 90rpx; */
		/* line-height: 90rpx; */
		border-radius: 50rpx;
		font-weight: bold;
		padding: 5rpx 40rpx;
	}

	.t-login input {
		height: 90rpx;
		line-height: 90rpx;
		margin-bottom: 50rpx;
		border-bottom: 1px solid #e9e9e9;
		font-size: 28rpx;
	}

	.t-login .t-a {
		position: relative;
	}

	.t-b {
		text-align: left;
		font-size: 42rpx;
		color: #ffffff;
		padding: 130rpx 0 0 70rpx;
		font-weight: bold;
		line-height: 70rpx;
	}

	.t-b-wx {
		text-align: left;
		font-size: 42rpx;
		color: #222222;
		padding: 30rpx 0 30rpx 70rpx;
		font-weight: bold;
		line-height: 70rpx;
	}

	.t-login .t-c {
		position: absolute;
		right: 22rpx;
		top: 22rpx;
		background: #5677fc;
		color: #fff;
		font-size: 24rpx;
		border-radius: 50rpx;
		height: 50rpx;
		line-height: 50rpx;
		padding: 0 25rpx;
	}

	.t-login .t-d {
		text-align: center;
		color: #999;
		margin: 80rpx 0;
	}

	.t-login .t-e {
		text-align: center;
		width: 250rpx;
		margin: 80rpx auto 0;
	}

	.t-login .t-g {
		float: left;
		width: 50%;
	}

	.t-login .t-e image {
		width: 50rpx;
		height: 50rpx;
	}

  .t-f {
		text-align: center;
		margin: 150rpx 0 0 0;
		color: #666;
	}

	.t-login .t-f text {
		margin-left: 20rpx;
		color: #aaaaaa;
		font-size: 27rpx;
	}

	.t-login .uni-input-placeholder {
		color: #aeaeae;
	}

	.cl {
		zoom: 1;
	}

	.cl:after {
		clear: both;
		display: block;
		visibility: hidden;
		height: 0;
		content: '\20';
	}

	.agreement {
		display: flex;
		flex-direction: row;
		flex-wrap: nowrap;
		align-items: flex-start;
		column-gap: 8rpx;
		font-size: 30rpx;
		margin-bottom: 0;
		color: #909399;
		text-align: left;
		height: auto;
		line-height: 44rpx;
		align-items: center;
	}

	.agreement-wrap {
		width: calc(100% - 40rpx);
		box-sizing: border-box;
		margin: 0 20rpx;
		padding: 20rpx 30rpx 20rpx 30rpx;
	}

	.agreement-wrap--highlight {
		width: calc(100% - 40rpx);
		box-sizing: border-box;
		margin: 0 18rpx;
		padding: 18rpx 30rpx 18rpx 30rpx;
		background: rgba(239, 68, 68, 0.08);
		border: 2rpx solid rgba(239, 68, 68, 0.55);
		border-radius: 16rpx;
		transition: background 0.2s ease, border-color 0.2s ease;
	}

	.agreement-wrap .agreement {
		margin-bottom: 0;
		width: 100%;
		justify-content: flex-start;
	}

	.agreement-checkbox {
		flex: 0 0 auto;
		width: 52rpx;
		height: 52rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.agreement-content {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-start;
		line-height: 44rpx;
		font-size: 13px;
	}

	.agreement-link {
		color: #2563eb;
		font-weight: 700;
	}

	.login-page {
		min-height: 100vh;
		background: #f5f7fb;
	}

	.login-card {
		position: relative;
		z-index: 2;
		width: 100%;
		margin-top: -80rpx;
		border-radius: 28rpx 28rpx 0 0;
		background: rgba(245, 247, 251, 0.98);
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.06);
		padding-bottom: calc(env(safe-area-inset-bottom) + 40rpx);
	}

	.login-brand {
		padding: 46rpx 40rpx 10rpx 40rpx;
	}

	.login-brand__title {
		font-size: 44rpx;
		font-weight: 900;
		color: #1f2937;
		letter-spacing: 2rpx;
	}

	.login-brand__subtitle {
		margin-top: 10rpx;
		font-size: 26rpx;
		color: #6b7280;
	}

	.login-section {
		padding: 10rpx 0 30rpx 0;
	}

	.wx-head {
		padding: 10rpx 80rpx 10rpx 80rpx;
	}

	.wx-head__title {
		font-size: 34rpx;
		font-weight: 800;
		color: #111827;
		line-height: 48rpx;
	}

	.wx-head__desc {
		margin-top: 10rpx;
		font-size: 26rpx;
		color: #6b7280;
	}

	.login-actions {
		display: flex;
		flex-direction: column;
		gap: 20rpx;
		padding: 26rpx 40rpx 10rpx 40rpx;
	}

	.login-actions--compact {
		padding-top: 10rpx;
		padding-bottom: 0;
	}

	.login-switch-wrap {
		align-items: center;
		justify-content: center;
	}

	.login-switch-btn {
		width: auto;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		padding: 12rpx 26rpx;
		border-radius: 999rpx;
		color: #374151;
		font-size: 26rpx;
		font-weight: 700;
	}

	.login-switch-btn::after {
		border: none;
	}

	.login-form-actions {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 20rpx;
		margin-top: 10rpx;
	}

	.btn {
		border-radius: 999rpx;
		font-weight: 800;
		font-size: 30rpx;
		padding: 16rpx 28rpx;
		box-sizing: border-box;
		width: 100%;
	}

	.btn::after {
		border: none;
	}

	.btn-primary {
		background: #2563eb;
		color: #fff;
	}

	.btn-wechat {
		background: #07c160;
		color: #fff;
	}

	.btn-wechat--small {
		padding: 12rpx 26rpx;
		font-size: 28rpx;
	}

	.btn-ghost {
		background: rgba(17, 24, 39, 0.06);
		color: #111827;
	}

	.login-tips {
		padding: 14rpx 40rpx 0 40rpx;
		text-align: center;
	}

	.login-form-actions .btn {
		flex: 1;
		width: auto;
	}

	.login-card .t-login {
		width: auto;
		margin: 0;
		padding: 10rpx 40rpx 0 40rpx;
		font-size: 28rpx;
	}

	.login-card .t-login input {
		background: rgba(255, 255, 255, 0.8);
		border-radius: 16rpx;
		padding: 0 26rpx;
		border-bottom: none;
		margin-bottom: 26rpx;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.04);
	}

	.t-login button.btn {
		border-radius: 999rpx;
		font-weight: 800;
		font-size: 30rpx;
		padding: 16rpx 28rpx;
	}

	.t-login button.btn-primary {
		background: #2563eb;
		color: #fff;
	}

	.t-login button.btn-wechat {
		background: #07c160;
		color: #fff;
	}

	.t-login button.btn-ghost {
		background: rgba(17, 24, 39, 0.06);
		color: #111827;
	}

	.login-card .t-login .t-f {
		margin: 80rpx 0 0 0;
	}
</style>