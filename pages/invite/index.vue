<template>
	<view class="invite-page">
		<image class="invite-bg" :src="bgUrl" mode="aspectFill" />
		<view class="invite-mask"></view>

		<view class="invite-card">
			<view class="invite-badge" v-if="fromType === 'team'">团队邀请</view>
			<view class="invite-title">邀请你体验 会议听悟</view>
			<view class="invite-desc">一键记录会议内容，自动生成纪要与摘要。</view>
			<view class="invite-desc" v-if="fromType === 'team'">你收到了一个团队邀请，登录后可查看并加入。</view>

			<view v-if="fromType === 'team' && loggedIn" class="invite-info">
				<view v-if="loading" class="info-status">正在加载邀请信息...</view>
				<view v-else-if="errorMsg" class="info-status error">{{ errorMsg }}</view>
				<view v-else-if="inviteDetail" class="info-list">
					<view class="info-row">
						<view class="label">团队</view>
						<view class="value">{{ inviteDetail.teamName || '-' }}</view>
					</view>
					<view class="info-row">
						<view class="label">邀请人</view>
						<view class="value">{{ inviteDetail.inviterName || '-' }}</view>
					</view>
					<view class="info-row" v-if="inviteDetail.inviterPhone">
						<view class="label">邀请人手机</view>
						<view class="value">{{ inviteDetail.inviterPhone }}</view>
					</view>
					<view class="info-row">
						<view class="label">角色</view>
						<view class="value">{{ roleText }}</view>
					</view>
					<!-- <view class="info-row" v-if="inviteDetail.expireTime">
						<view class="label">过期时间</view>
						<view class="value">{{ inviteDetail.expireTime }}</view>
					</view> -->
				</view>
				<view v-else class="info-status">未找到对应邀请信息</view>
			</view>

			<view class="invite-actions">
				<template v-if="fromType === 'team' && loggedIn">
					<button class="btn danger" @click="rejectInviteNow" :disabled="processing">拒绝邀请</button>
					<button class="btn primary" @click="acceptInviteNow" :disabled="processing">同意加入</button>
				</template>
				<template v-else-if="fromType === 'team' && !loggedIn">
					<button class="btn ghost" @click="goExperience">先体验功能</button>
					<button class="btn primary" @click="goLogin">登录后处理邀请</button>
				</template>
				<template v-else>
					<button class="btn ghost" @click="goLogin">去登录注册</button>
					<button class="btn primary" @click="goExperience">体验功能</button>
				</template>
			</view>
			<view class="invite-foot">点击即表示你同意遵守平台规则</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, computed } from 'vue'
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import { getToken } from '@/utils/auth'
	import { previewInvite, acceptInvite, rejectInvite } from '@/api/team.js'

	const bgUrl = ref('/static/image/invite.jpg')
	const fromType = ref('')
	const inviteCode = ref('')
	const inviterUserId = ref('')
	const loggedIn = ref(false)
	const loading = ref(false)
	const errorMsg = ref('')
	const inviteDetail = ref(null)
	const processing = ref(false)

	const effectiveInviteCode = computed(() => {
		return inviteCode.value || uni.getStorageSync('pendingInviteCode') || ''
	})

	const roleText = computed(() => {
		const role = inviteDetail.value && inviteDetail.value.role
		const roleMap = {
			'OWNER': '所有者',
			'ADMIN': '管理员',
			'MEMBER': '成员'
		}
		return roleMap[role] || '成员'
	})

	const normalizeFromType = (value) => {
		if (!value) return ''
		const v = String(value)
		if (v === 'team') return 'team'
		return v
	}

	const ensurePendingInviteStorage = () => {
		if (effectiveInviteCode.value) {
			uni.setStorageSync('pendingInviteCode', effectiveInviteCode.value)
		}
		if (inviterUserId.value) {
			uni.setStorageSync('pendingInviterUserId', inviterUserId.value)
		}
	}

	const loadPreview = async () => {
		if (!effectiveInviteCode.value) {
			inviteDetail.value = null
			errorMsg.value = ''
			return
		}
		loading.value = true
		errorMsg.value = ''
		try {
			const res = await previewInvite(effectiveInviteCode.value)
			if (res && res.data && res.data.code === 200) {
				inviteDetail.value = { ...(res.data.data || {}), inviteCode: effectiveInviteCode.value }
			} else {
				inviteDetail.value = null
				errorMsg.value = (res && res.data && res.data.msg) ? res.data.msg : '加载失败'
			}
		} catch (e) {
			inviteDetail.value = null
			errorMsg.value = '加载失败'
		} finally {
			loading.value = false
		}
	}

	onLoad((options) => {
		fromType.value = normalizeFromType(options && options.from)
		inviteCode.value = options && options.inviteCode ? String(options.inviteCode) : (uni.getStorageSync('pendingInviteCode') || '')
		inviterUserId.value = options && options.inviterUserId ? String(options.inviterUserId) : (uni.getStorageSync('pendingInviterUserId') || '')
		loggedIn.value = !!getToken()
		if (!fromType.value && effectiveInviteCode.value) {
			fromType.value = 'team'
		}
		ensurePendingInviteStorage()
		if (fromType.value === 'team' && loggedIn.value) {
			loadPreview()
		}
	})

	onShow(() => {
		loggedIn.value = !!getToken()
		if (fromType.value === 'team' && loggedIn.value) {
			loadPreview()
		}
	})

	const goLogin = () => {
		ensurePendingInviteStorage()
		const params = []
		if (inviteCode.value) params.push(`inviteCode=${encodeURIComponent(inviteCode.value)}`)
		if (inviterUserId.value) params.push(`inviterUserId=${encodeURIComponent(inviterUserId.value)}`)
		const qs = params.length ? `?${params.join('&')}` : ''
		uni.redirectTo({ url: `/pages/login${qs}` })
	}

	const goExperience = () => {
		uni.reLaunch({ url: '/pages/home/index' })
	}

	const acceptInviteNow = async () => {
		if (!effectiveInviteCode.value) {
			uni.showToast({ title: '缺少邀请码', icon: 'none' })
			return
		}
		if (processing.value) return
		processing.value = true
		try {
			const res = await acceptInvite(effectiveInviteCode.value)
			if (res && res.data && res.data.code === 200) {
				uni.removeStorageSync('pendingInviteCode')
				uni.removeStorageSync('pendingInviterUserId')
				uni.showToast({ title: '已加入团队', icon: 'success' })
				setTimeout(() => {
					uni.reLaunch({ url: '/pages/home/index' })
				}, 800)
				return
			}
			uni.showToast({ title: (res && res.data && res.data.msg) ? res.data.msg : '加入失败', icon: 'none' })
		} catch (e) {
			uni.showToast({ title: '加入失败', icon: 'none' })
		} finally {
			processing.value = false
		}
	}

	const rejectInviteNow = async () => {
		if (!effectiveInviteCode.value) {
			uni.showToast({ title: '缺少邀请码', icon: 'none' })
			return
		}
		if (processing.value) return
		uni.showModal({
			title: '拒绝邀请',
			content: '确定拒绝该邀请吗？',
			success: async (r) => {
				if (!r.confirm) return
				processing.value = true
				try {
					const res = await rejectInvite(effectiveInviteCode.value)
					if (res && res.data && res.data.code === 200) {
						uni.removeStorageSync('pendingInviteCode')
						uni.removeStorageSync('pendingInviterUserId')
						uni.showToast({ title: '已拒绝', icon: 'success' })
						setTimeout(() => {
							uni.reLaunch({ url: '/pages/home/index' })
						}, 800)
						return
					}
					uni.showToast({ title: (res && res.data && res.data.msg) ? res.data.msg : '拒绝失败', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: '拒绝失败', icon: 'none' })
				} finally {
					processing.value = false
				}
			}
		})
	}
</script>

<style>
	.invite-page {
		position: relative;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
	}

	.invite-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.invite-mask {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.38) 0%, rgba(0, 0, 0, 0.62) 70%, rgba(0, 0, 0, 0.70) 100%);
	}

	.invite-card {
		position: absolute;
		left: 50%;
		/* bottom: calc(76px + env(safe-area-inset-bottom)); */
		bottom: 50%;
		/* transform: translateX(-50%); */
		transform: translate(-50%, 50%);
		width: calc(100% - 48px);
		max-width: 360px;
		background: rgba(255, 255, 255, 0.92);
		border-radius: 20px;
		padding: 22px 18px;
		box-sizing: border-box;
		box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
		backdrop-filter: blur(10px);
	}

	.invite-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 4px 10px;
		border-radius: 999px;
		font-size: 12px;
		color: #1b5cff;
		background: rgba(79, 132, 255, 0.12);
		border: 1px solid rgba(79, 132, 255, 0.25);
		margin: 0 auto 10px;
	}

	.invite-title {
		font-size: 20px;
		font-weight: 700;
		color: #303133;
		text-align: center;
		letter-spacing: 0.5px;
	}

	.invite-desc {
		margin-top: 10px;
		font-size: 13px;
		line-height: 1.6;
		color: #606266;
		text-align: center;
	}

	.invite-info {
		margin-top: 14px;
		padding: 12px 12px;
		border-radius: 16px;
		background: rgba(17, 24, 39, 0.04);
		border: 1px solid rgba(17, 24, 39, 0.06);
	}

	.info-status {
		font-size: 12px;
		color: #6b7280;
		text-align: center;
		line-height: 1.6;
		padding: 4px 0;
	}

	.info-status.error {
		color: #ef4444;
	}

	.info-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.info-row {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: flex-start;
		gap: 10px;
	}

	.info-row .label {
		font-size: 12px;
		color: #6b7280;
		flex: 0 0 auto;
	}

	.info-row .value {
		font-size: 12px;
		color: #111827;
		font-weight: 600;
		text-align: right;
		flex: 1;
		word-break: break-all;
	}

	.invite-actions {
		margin-top: 18px;
		display: flex;
		flex-direction: row;
		gap: 12px;
	}

	.btn {
		flex: 1;
		border-radius: 14px;
		font-size: 14px;
		padding: 12px 0;
		line-height: 1;
		font-weight: 600;
	}

	.btn::after {
		border: none;
	}

	.btn.ghost {
		background: #f5f7fa;
		color: #303133;
	}

	.btn.danger {
		background: rgba(245, 108, 108, 0.12);
		color: #f56c6c;
		border: 1px solid rgba(245, 108, 108, 0.25);
	}

	.btn.primary {
		background: #4f84ff;
		color: #ffffff;
	}

	.invite-foot {
		margin-top: 14px;
		font-size: 12px;
		color: #909399;
		text-align: center;
	}
</style>
