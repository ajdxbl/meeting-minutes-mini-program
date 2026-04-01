<template>
	<view class="my-main">
		<view class="my-bg" aria-hidden="true">
			<view class="my-bg__blob my-bg__blob--1"></view>
			<view class="my-bg__blob my-bg__blob--2"></view>
		</view>
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="my-top">
				个人中心
			</view>
		</view>
		<view class="page-content">
			<view class="my-user flex-between-mian my-card" @click="goLogin(0)">
				<view class="flex-between-mian">
					<view class="user-avatar">
						<image :src="userPic" mode="aspectFit"></image>
					</view>
					<view class="text-line marlf10" v-if="getToken()">
						<view class="user-mian">{{userName}}</view>
						<view class="user-team" v-if="currentTeamName">
							<uni-icons type="flag-filled" size="12" color="#909399"></uni-icons>
							<text>{{ currentTeamName }}</text>
						</view>
						<view class="user-team" v-else>
							<uni-icons type="person" size="12" color="#909399"></uni-icons>
							<text>个人空间</text>
						</view>
					</view>
					<view class="text-line marlf10" v-else>
						<view class="user-mian">
							未登录
						</view>
						<view class="user-info">
							登录会议听悟，体验更多功能
						</view>
					</view>
				</view>
				<view v-show="!getToken()" class="show-login" @click="goLogin()">
					立即登录
				</view>
				<button
					v-show="showBindWx"
					class="show-login show-bindwx"
					open-type="getPhoneNumber"
					:disabled="bindingWx"
					@getphonenumber="onBindWxGetPhoneNumber"
					@click.stop
				>
					绑定微信
				</button>
			</view>

			<view v-if="getToken()" class="vip-card" @click="goVip">
				<view class="vip-card__header">
					<view class="vip-card__title">
						<uni-icons type="paperplane-filled" size="16" color="#0ea5a4"></uni-icons>
						<text class="vip-card__title-text">AI 配额</text>
						<text class="vip-card__status">{{ vipTitle }}</text>
					</view>
					<view class="vip-card__cta" @click.stop="goVip">{{ vipCtaText }}</view>
				</view>
				<view class="vip-card__desc">{{ vipDescText }}</view>
				<view class="vip-card__chips" v-if="isMembershipActive">
					<view class="vip-chip">
						<text class="vip-chip__k">开通</text>
						<text class="vip-chip__v">{{ membershipStartTimeText }}</text>
					</view>
					<view class="vip-chip">
						<text class="vip-chip__k">到期</text>
						<text class="vip-chip__v">{{ membershipExpireTimeText }}</text>
					</view>
				</view>
			</view>
			<view class="my-tools my-card">
				<view class="my-section-title">我的工具</view>
				<view class="tools-container">
					<view class="item" @click="invite">
						<view class="tool-item__icon">
							<uni-icons type="redo-filled" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							邀请新人
						</view>
					</view>
					<view class="item" @click="goTeam" v-show="getToken()">
						<view class="tool-item__icon">
							<uni-icons type="person-filled" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							团队切换
						</view>
					</view>
					<view class="item" @click="goTeamManage" v-show="canManageTeam">
						<view class="tool-item__icon">
							<uni-icons type="settings-filled" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							团队管理
						</view>
					</view>
					<view class="item" @click="goInfo" v-show="getToken()">
						<view class="tool-item__icon">
							<uni-icons type="email-filled" size="22" color="#111827"></uni-icons>
						</view>
						<view class="info-badge" v-if="pendingInviteCount > 0">{{ pendingInviteCount > 99 ? '99+' : pendingInviteCount }}</view>
						<view class="item-text">
							邀请记录
						</view>
					</view>
					<view class="item" @click="goLogin(1)">
						<view class="tool-item__icon">
							<uni-icons custom-prefix="iconfont" type="icon-yijianfankui2" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							意见反馈
						</view>
					</view>
					<button open-type="contact" class="item item-btn" v-show="getToken()">
						<view class="tool-item__icon">
							<uni-icons custom-prefix="iconfont" type="icon-lianxikefu" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							联系客服
						</view>
					</button>
					<view class="item" v-show="getToken()"  @click="loginOut">
						<view class="tool-item__icon tool-item__icon--danger">
							<uni-icons custom-prefix="iconfont" type="icon-tuichudenglu" size="22" color="#111827"></uni-icons>
						</view>
						<view class="item-text">
							退出登录
						</view>
					</view>
				</view>
			</view>
		</view>
		<view>
			<uni-popup ref="logoutDialog" type="dialog">
				<uni-popup-dialog type="info" cancelText="取消" confirmText="确定" title="退出登录" content="是否确认退出登录?"
					@confirm="logoutConfirm" @close="logoutClose"></uni-popup-dialog>
			</uni-popup>
		</view>
		
		<view>
			<uni-popup ref="uploadLimitDialog" type="dialog">
				<view class="upload-limit-dialog">
					<view class="upload-limit-content">
						{{ uploadLimitDialogContent || '邀请新用户即可增加上传次数，或等到明天再试。' }}
					</view>
					<view class="upload-limit-actions">
						<button class="upload-limit-btn ghost" @click="closeUploadLimitDialog">我知道了</button>
						<button class="upload-limit-btn primary" open-type="share" @click="closeUploadLimitDialog">邀请新人</button>
					</view>
				</view>
			</uni-popup>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		onMounted
	} from 'vue'
	import {
		getToken,
		saveToken,
		removeToken
	} from '@/utils/auth';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		onShow,
		onReady,
		onHide,
		onLoad,
		onShareAppMessage
	} from '@dcloudio/uni-app'
	import userPic from '@/static/image/logo1.png'
	import { getCurrentTeamId } from '@/utils/team.js'
	import { getMyTeams, getMyPendingInvites } from '@/api/team.js'
	import { bindWx } from '@/api/login.js'
	import { getMembershipStatus } from '@/api/my.js'
	import env from '@/env'

	const navBarHeight = ref(0);
	const userStore = useAuthStore();
	const userInfo = ref(null)
	const userName = ref(null)
	const logoutDialog = ref(null)
	const currentTeamName = ref('')  // 当前团队名称
	const currentTeamRole = ref('')
	const pendingInviteCount = ref(0)
	const canManageTeam = ref(false)
	const bindingWx = ref(false)
	const showBindWx = ref(false)
	const uploadLimitDialog = ref(null)
	const membershipStatus = ref(null)
	const membershipLoading = ref(false)
	const shouldAutoInvite = ref(false)
	const autoInviteDone = ref(false)

	const vipInfo = computed(() => {
		const loginInfo = uni.getStorageSync('loginInfo')
		const data = loginInfo && loginInfo.data ? loginInfo.data : loginInfo
		return data || {}
	})

	const getAnyNumber = (obj, keys) => {
		for (const k of keys) {
			const v = obj && obj[k] !== undefined && obj[k] !== null ? obj[k] : undefined
			if (typeof v === 'number' && !Number.isNaN(v)) return v
			if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) return Number(v)
		}
		return 0
	}

	const isVipOpened = computed(() => {
		const v = vipInfo.value
		const m = membershipStatus.value
		return !!(
			m?.isMember === 1 ||
			m?.isMember === '1' ||
			v?.vipOpened ||
			v?.isVip ||
			v?.vip ||
			v?.vipStatus === 1 ||
			v?.vipStatus === '1' ||
			v?.memberStatus === 1 ||
			v?.memberStatus === '1'
		)
	})

	const loadMembership = async () => {
		if (!getToken()) {
			membershipStatus.value = null
			return
		}
		if (membershipLoading.value) return
		membershipLoading.value = true
		try {
			const res = await getMembershipStatus()
			const data = res && res.data ? res.data : null
			if (data && data.code === 200) {
				membershipStatus.value = data.data || null
				data.data.isMember == 1?uni.setStorageSync('isVip', true):uni.setStorageSync('isVip', false)
			} else if (data && data.code === 201) {
				membershipStatus.value = {
					isMember: 0
				}
				uni.setStorageSync('isVip',false)
			} else {
				membershipStatus.value = null
			}
		} catch (e) {
			membershipStatus.value = null
		} finally {
			membershipLoading.value = false
		}
	}

	const isMembershipActive = computed(() => {
		const m = membershipStatus.value
		return !!(m && (m.isMember === 1 || m.isMember === '1'))
	})

	const formatMembershipTime = (val) => {
		if (!val) return '--'
		const s = String(val)
		return s.length >= 10 ? s.slice(0, 10) : s
	}

	const membershipCardTypeText = computed(() => {
		const v = membershipStatus.value
		return v && v.cardType ? String(v.cardType) : '--'
	})

	const membershipStartTimeText = computed(() => {
		const v = membershipStatus.value
		return formatMembershipTime(v && v.startTime)
	})

	const membershipExpireTimeText = computed(() => {
		const v = membershipStatus.value
		return formatMembershipTime(v && v.expireTime)
	})

	const vipDescText = computed(() => {
		if (isMembershipActive.value) return '查看会员有效期与权益说明'
		return '点击获取额度和使用权益的更多信息。'
	})

	const vipRemainingMinutes = computed(() => {
		const v = vipInfo.value
		return getAnyNumber(v, ['vipRemainingMinutes', 'remainMinutes', 'remainingMinutes', 'aiMinutes', 'leftMinutes', 'minutes'])
	})

	const vipRemainingTokens = computed(() => {
		const v = vipInfo.value
		return getAnyNumber(v, ['vipRemainingTokens', 'remainTokens', 'remainingTokens', 'aiTokens', 'leftTokens', 'tokens', 'tokenCount'])
	})

	const vipFreeTimes = computed(() => {
		const v = vipInfo.value
		return getAnyNumber(v, ['vipFreeTimes', 'freeTimes', 'freeCount', 'remainingFreeTimes', 'leftFreeTimes'])
	})

	const vipTitle = computed(() => (isVipOpened.value ? '已开通VIP' : '未开通VIP'))
	const vipCtaText = computed(() => (isVipOpened.value ? '查看权益' : '立即开通'))
	const vipTimeText = computed(() => `${vipRemainingMinutes.value}分钟`)
	const vipTokenText = computed(() => `${vipRemainingTokens.value}字数`)
	const vipFreeTimesText = computed(() => `${vipFreeTimes.value}次`)

	const goVip = () => {
		if (!getToken()) {
			uni.redirectTo({ url: '/pages/login' })
			return
		}
		uni.navigateTo({ url: '/pages/vip/index' })
	}

	const closeUploadLimitDialog = () => {
		uploadLimitDialog.value && uploadLimitDialog.value.close()
	}

	onShareAppMessage(() => {
		console.log(encodeURIComponent(userStore.userId || ''))
		return {
			title: '邀请你注册 会议听悟',
			path: `/pages/invite/index?from=my&inviterUserId=${encodeURIComponent(userStore.userId || '')}`,
			imageUrl: '/static/image/invite.jpg'
		}
	})

	const invite = () => {
		uploadLimitDialog.value.open()
	}

	const isWxBound = (u) => {
		return !!(
			u?.openId ||
			u?.openid ||
			u?.wxOpenId ||
			u?.wxopenid ||
			u?.unionId ||
			u?.unionid ||
			u?.wxUnionId ||
			u?.wxunionid ||
			uni.getStorageSync('wxBound')
		)
	}

	onLoad((options) => {
		try {
			shouldAutoInvite.value = !!(options && String(options.triggerInvite) === '1')
			autoInviteDone.value = false
		} catch (e) {}
	})

	const refreshUserProfile = () => {
		if (!getToken()) {
			userInfo.value = null
			userName.value = null
			showBindWx.value = false
			return
		}
		userInfo.value = (uni.getStorageSync('loginInfo') && uni.getStorageSync('loginInfo').user) ? uni.getStorageSync('loginInfo').user : null
		userName.value = userInfo.value ? userInfo.value.userName : null
		showBindWx.value = uni.getStorageSync('loginMethod') === 'password' && !isWxBound(userInfo.value)
	}

	const onBindWxGetPhoneNumber = async (e) => {
		if (bindingWx.value) return
		if (!getToken()) {
			uni.redirectTo({
				url: '/pages/login'
			})
			return
		}
		if (!e || !e.detail || !e.detail.code) {
			uni.showToast({
				title: '已取消授权',
				icon: 'none'
			})
			return
		}
		bindingWx.value = true
		try {
			const loginRes = await new Promise((resolve, reject) => {
				uni.login({
					provider: 'weixin',
					success: resolve,
					fail: reject
				})
			})
			const params = {
				xcxCode: e.detail.code,
				code: loginRes.code,
				clientId: env.VITE_APP_CLIENT_ID,
				tenantId: '000000'
			}
			const res = await bindWx(params)
			if (res && res.data && res.data.code === 200) {
				uni.showToast({
					title: '绑定成功',
					icon: 'none'
				})
				uni.setStorageSync('wxBound', true)
				await userStore.getInfoData()
				refreshUserProfile()
			} else {
				uni.showToast({
					title: (res && res.data && res.data.msg) ? res.data.msg : '绑定失败',
					icon: 'none'
				})
			}
		} catch (error) {
			uni.showToast({
				title: '绑定失败',
				icon: 'none'
			})
		} finally {
			bindingWx.value = false
		}
	}

	const loadPendingInviteCount = async () => {
		if (!getToken()) {
			pendingInviteCount.value = 0
			return
		}
		try {
			const res = await getMyPendingInvites()
			if (res.data.code === 200) {
				pendingInviteCount.value = (res.data.data || []).length
			} else {
				pendingInviteCount.value = 0
			}
		} catch (e) {
			pendingInviteCount.value = 0
		}
	}

	const updateCanManageTeam = () => {
		if (!getToken()) {
			canManageTeam.value = false;
			return false;
		}
		const team = uni.getStorageSync('myTeams')
		if (!team || !team.teamId) {
			canManageTeam.value = false;
			return false;
		}
		const role = team.role || team.myRole;
		canManageTeam.value = role === 'OWNER' || role === 'ADMIN' || role === 'MEMBER';
		return canManageTeam.value;
	}

	const goLogin = (val) => {
		if(!getToken()){
			uni.redirectTo({
				url:'/pages/login'
			})
			return
		}
		if(val == 1) {
			uni.navigateTo({
				url:'/pages/my/opinion'
			})
		}
	}

	const loginOut = () => {
		logoutDialog.value.open()
	}

	const logoutConfirm = async () => {
		await userStore.logout()
		await uni.redirectTo({
			url:'/pages/login'
		})
	}

	const logoutClose = () => {
		logoutDialog.value.close()
	}

	const goTeam = () => {
		if(!getToken()){
			uni.redirectTo({
				url:'/pages/login'
			})
			return
		}
		uni.navigateTo({
			url:'/pages/my/team'
		})
	}

	const goInfo = () => {
		if (!getToken()) {
			uni.redirectTo({
				url: '/pages/login'
			})
			return
		}
		uni.navigateTo({
			url: '/pages/info/index'
		})
	}

	const goTeamManage = () => {
		if (!getToken()) {
			uni.redirectTo({
				url: '/pages/login'
			})
			return
		}
		uni.navigateTo({
			url: '/pages/team/manage'
		})
	}

	const loadCurrentTeam = async () => {
		if (!getToken()) {
			currentTeamName.value = ''
			currentTeamRole.value = ''
			return
		}

		const teamId = getCurrentTeamId()
		if (!teamId) {
			// 当前在个人空间
			currentTeamName.value = ''
			currentTeamRole.value = ''
			return
		}
		currentTeamName.value = uni.getStorageSync('myTeams').teamName
		currentTeamRole.value = uni.getStorageSync('myTeams').role || uni.getStorageSync('myTeams').myRole || ''
	}

	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		try {
			const res = await uni.getSystemInfo();
			// 获取状态栏高度（刘海高度）
			const statusBarHeight = res.statusBarHeight;
			// 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
			const defaultNavBarHeight = res.platform === 'ios' ? 54 : 58;
			// 计算自定义导航栏的高度
			navBarHeight.value = statusBarHeight + defaultNavBarHeight;
		} catch (error) {
			console.error('获取设备信息失败:', error);
		}
		setTimeout(()=>{
			if(getToken()){
				refreshUserProfile()
				// 加载当前团队信息
				loadCurrentTeam()
				loadPendingInviteCount()
				loadMembership()
			}
		},500)
	});

	onShow(()=>{
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		const paySuccess = !!uni.getStorageSync('vip_pay_success')
		if (paySuccess) {
			uni.removeStorageSync('vip_pay_success')
		}
		// 刷新团队信息（从团队页面返回时可能切换了团队）
		if(getToken()){
				refreshUserProfile()
				loadCurrentTeam()
				loadPendingInviteCount()
				updateCanManageTeam()
				loadMembership()
				if (paySuccess) {
					uni.showToast({ title: '会员信息已更新', icon: 'none' })
				}
		} else {
			membershipStatus.value = null
		}
		try {
			if (shouldAutoInvite.value && !autoInviteDone.value) {
				autoInviteDone.value = true
				shouldAutoInvite.value = false
				setTimeout(() => {
					try { invite() } catch (e) {}
				}, 0)
			}
		} catch (e) {}
	})
</script>

<style>
	.my-main {
		min-height: 100vh;
		background: linear-gradient(180deg, #f5f7fb 0%, #f7fbff 45%, #ffffff 100%);
		position: relative;
		overflow: hidden;
	}

	.my-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 260px;
		pointer-events: none;
	}

	.my-bg__blob {
		position: absolute;
		border-radius: 999px;
		filter: blur(0px);
		opacity: 0.7;
		background: radial-gradient(circle at 30% 30%, rgba(79, 132, 255, 0.22), rgba(79, 132, 255, 0) 62%);
	}

	.my-bg__blob--1 {
		width: 220px;
		height: 220px;
		left: -90px;
		top: -70px;
	}

	.my-bg__blob--2 {
		width: 260px;
		height: 260px;
		right: -120px;
		top: -90px;
		opacity: 0.55;
		background: radial-gradient(circle at 30% 30%, rgba(14, 165, 164, 0.20), rgba(14, 165, 164, 0) 65%);
	}

	.my-card {
		background-color: rgba(255, 255, 255, 0.92);
		backdrop-filter: blur(6px);
		border: 1px solid rgba(15, 23, 42, 0.06);
		box-shadow: 0 12px 26px rgba(31, 35, 41, 0.06);
		border-radius: 18px;
	}

	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		background-color: #f5f7fb;
		/* border-bottom: 1px solid #EEEEEE; */
	}
	
	.my-top {
		position: absolute;
		bottom: 10%;
		margin-left: 20px;
		font-size: 20px;
		font-weight: 700;
	}
	
	.page-content {
		flex: 1;
		padding: 10px 20px 20px 20px;
		position: relative;
		z-index: 1;
	}
	
	.my-user {
		padding: 14px 14px;
		margin-top: 10px;
	}
	
	.vip-card {
		margin-top: 14px;
		background: linear-gradient(135deg, rgba(236, 254, 255, 1) 0%, rgba(255, 255, 255, 1) 62%);
		border-radius: 16px;
		padding: 14px;
		box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
		border: 1px solid rgba(14, 165, 164, 0.16);
	}
	
	.vip-card__header {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}
	
	.vip-card__title {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 8px;
	}
	
	.vip-card__title-text {
		font-size: 15px;
		font-weight: 700;
		color: #0f172a;
	}
	
	.vip-card__status {
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 11px;
		color: #0ea5a4;
		background-color: rgba(14, 165, 164, 0.10);
		border: 1px solid rgba(14, 165, 164, 0.18);
	}
	
	.vip-card__cta {
		padding: 6px 10px;
		border-radius: 999px;
		font-size: 12px;
		color: #ffffff;
		background: linear-gradient(135deg, #0ea5a4 0%, #2563eb 100%);
	}
	
	.vip-card__desc {
		margin-top: 8px;
		font-size: 12px;
		color: #64748b;
	}
	
	.vip-card__chips {
		margin-top: 12px;
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 8px;
	}
	
	.vip-chip {
		padding: 8px 10px;
		border-radius: 12px;
		background-color: rgba(255, 255, 255, 0.9);
		border: 1px solid rgba(2, 132, 199, 0.10);
		display: flex;
		flex-direction: row;
		align-items: baseline;
		gap: 6px;
	}
	
	.vip-chip__k {
		font-size: 12px;
		color: #64748b;
	}
	
	.vip-chip__v {
		font-size: 13px;
		font-weight: 800;
		color: #0f172a;
	}
	
	.user-avatar {
		width: 50px;
		height: 50px;
		border-radius: 50%;
		overflow: hidden;
	}
	
	.user-avatar image {
		width: 100%;
		height: 100%;
	}
	
	.user-mian {
		font-size: 20px;
		font-weight: 700;
	}
	
	.user-info {
		font-size: 13px;
		color: #565f7f;
		margin-top: 5px;
	}
	
	.user-team {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 13px;
		color: #909399;
		margin-top: 6px;
	}
	
	.user-team text {
		color: #909399;
	}
	
	.show-login {
		padding: 5px 10px;
		color: #fff;
		background: linear-gradient(135deg, #245bff 0%, #6a8cff 100%);
		border-radius: 40px;
		flex-shrink: 0;
		font-size: 13px;
		box-shadow: 0 10px 18px rgba(36, 91, 255, 0.22);
	}
	
	.show-bindwx {
		margin-left: 10px;
		border: none;
		line-height: unset;
	}
	
	.my-tools {
		padding: 18px 16px;
		margin-top: 20px;
	}
	
	.my-section-title {
		font-size: 16px;
		font-weight: 800;
		color: #0f172a;
		line-height: 22px;
		position: relative;
		padding-left: 10px;
		margin-bottom: 14px;
	}
	
	.my-section-title::before {
		content: '';
		position: absolute;
		left: 0;
		top: 2px;
		width: 4px;
		height: 18px;
		border-radius: 999px;
		background: linear-gradient(180deg, rgba(79, 132, 255, 1), rgba(14, 165, 164, 0.65));
	}
	
	.tools-container {
		display: grid;
		grid-template-columns: repeat(3, 1fr); /* 3 等分列 */
		gap: 10px;             /* 可选：间距 */
		padding-top: 4px;
	}
	
	.item {
		text-align: center;
		position: relative;
		margin-bottom: 16px;
		padding: 10px 6px;
		border-radius: 14px;
		background: linear-gradient(180deg, rgba(248, 250, 252, 1) 0%, rgba(255, 255, 255, 1) 100%);
		border: 1px solid rgba(15, 23, 42, 0.06);
	}
	
	.item:active {
		transform: translateY(1px);
		opacity: 0.92;
	}
	
	.tool-item__icon {
		width: 40px;
		height: 40px;
		border-radius: 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0 auto 6px auto;
		background: linear-gradient(135deg, rgba(79, 132, 255, 0.16) 0%, rgba(14, 165, 164, 0.10) 100%);
		border: 1px solid rgba(79, 132, 255, 0.14);
	}
	
	.tool-item__icon--danger {
		background: linear-gradient(135deg, rgba(250, 53, 52, 0.10) 0%, rgba(79, 132, 255, 0.08) 100%);
		border-color: rgba(250, 53, 52, 0.14);
	}
	
	.info-badge {
		position: absolute;
		top: 6px;
		right: 14px;
		min-width: 16px;
		height: 16px;
		padding: 0 4px;
		background-color: #f56c6c;
		color: #fff;
		border-radius: 999px;
		font-size: 11px;
		line-height: 16px;
		text-align: center;
		box-sizing: border-box;
	}
	
	.item-text {
		line-height: 1.6;
		font-size: 13px;
		color: #1f2937;
		font-weight: 600;
	}
	
	.item-btn {
		border-radius: unset;
		background-color: transparent;
		-webkit-tap-highlight-color: transparent;
		color: #000;
		cursor: pointer;
		display: block;
		font-size: 18px;
		line-height: unset;
		margin-left: unset;
		margin-right: unset;
		overflow: hidden;
		border: unset;
		box-sizing: unset;
		padding-left: unset;
		padding-right: unset;
	}
	
	.item-btn::after {
		border: unset;
		border-radius: unset;
		box-sizing: unset;
	}
	.upload-limit-dialog {
		width: 290px;
		background-color: #ffffff;
		border-radius: 14px;
		padding: 18px 16px 14px 16px;
		box-sizing: border-box;
	}
	
	.upload-limit-title {
		font-size: 16px;
		font-weight: 700;
		color: #303133;
		text-align: center;
		margin-bottom: 10px;
	}
	
	.upload-limit-content {
		font-size: 13px;
		color: #606266;
		line-height: 1.5;
		text-align: left;
	}
	
	.upload-limit-actions {
		margin-top: 14px;
		display: flex;
		flex-direction: row;
		gap: 10px;
	}
	
	.upload-limit-btn {
		flex: 1;
		border-radius: 10px;
		font-size: 14px;
		padding: 10px 0;
		line-height: 1;
	}
	
	.upload-limit-btn.ghost {
		background-color: #f5f7fa;
		color: #303133;
	}
	
	.upload-limit-btn.primary {
		background-color: #4f84ff;
		color: #ffffff;
	}
</style>