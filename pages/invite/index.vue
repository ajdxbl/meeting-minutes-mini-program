<template>
	<view class="invite-page">
		<image class="invite-bg" :src="bgUrl" mode="aspectFill" />
		<view class="invite-mask"></view>

		<view class="invite-card">
			<view class="invite-badge" v-if="fromType === 'team'">团队邀请</view>
			<view class="invite-title">邀请你体验 会议听悟</view>
			<view class="invite-desc">一键记录会议内容，自动生成纪要与摘要。</view>
			<view class="invite-desc" v-if="fromType === 'team'">你收到了一个团队邀请，登录后可查看并加入。</view>

			<view class="invite-actions">
				<button class="btn ghost" @click="goLogin">去登录注册</button>
				<button class="btn primary" @click="goExperience">体验功能</button>
			</view>
			<view class="invite-foot">点击即表示你同意遵守平台规则</view>
		</view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'

	const bgUrl = ref('/static/image/invite.jpg')
	const fromType = ref('')
	const inviteCode = ref('')
	const inviterUserId = ref('')

	onLoad((options) => {
		fromType.value = options && options.from ? String(options.from) : ''
		inviteCode.value = options && options.inviteCode ? String(options.inviteCode) : ''
		inviterUserId.value = options && options.inviterUserId ? String(options.inviterUserId) : ''

		if (inviteCode.value) {
			uni.setStorageSync('pendingInviteCode', inviteCode.value)
		}
		if (inviterUserId.value) {
			uni.setStorageSync('pendingInviterUserId', inviterUserId.value)
		}
	})

	const goLogin = () => {
		const params = []
		if (inviteCode.value) params.push(`inviteCode=${encodeURIComponent(inviteCode.value)}`)
		if (inviterUserId.value) params.push(`inviterUserId=${encodeURIComponent(inviterUserId.value)}`)
		const qs = params.length ? `?${params.join('&')}` : ''
		uni.redirectTo({ url: `/pages/login${qs}` })
	}

	const goExperience = () => {
		uni.reLaunch({ url: '/pages/home/index' })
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

	.btn.primary {
		background: #007aff;
		color: #ffffff;
	}

	.invite-foot {
		margin-top: 14px;
		font-size: 12px;
		color: #909399;
		text-align: center;
	}
</style>
