<template>
	<view class="invite-page">
		<image class="invite-bg" :src="bgUrl" mode="aspectFill" />
		<view class="invite-mask"></view>

		<view class="invite-card">
			<view class="invite-title">邀请你体验 会议听悟</view>
			<view class="invite-desc">
				一键记录会议内容，自动生成纪要与摘要。
			</view>
			<view class="invite-desc" v-if="fromType === 'team'">
				你收到了一个团队邀请，登录后可查看并加入。
			</view>

			<view class="invite-actions">
				<button class="btn ghost" @click="goLogin">去登录注册</button>
				<button class="btn primary" @click="goExperience">体验功能</button>
			</view>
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
		uni.navigateTo({ url: `/pages/login${qs}` })
	}

	const goExperience = () => {
		uni.switchTab({ url: '/pages/home/index' })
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
		background: rgba(0, 0, 0, 0.45);
	}

	.invite-card {
		position: absolute;
		left: 50%;
		bottom: 70px;
		transform: translateX(-50%);
		width: calc(100% - 48px);
		max-width: 360px;
		background: rgba(255, 255, 255, 0.94);
		border-radius: 18px;
		padding: 18px 16px;
		box-sizing: border-box;
	}

	.invite-title {
		font-size: 18px;
		font-weight: 700;
		color: #303133;
		text-align: center;
	}

	.invite-desc {
		margin-top: 10px;
		font-size: 13px;
		line-height: 1.6;
		color: #606266;
	}

	.invite-actions {
		margin-top: 16px;
		display: flex;
		flex-direction: row;
		gap: 12px;
	}

	.btn {
		flex: 1;
		border-radius: 12px;
		font-size: 14px;
		padding: 12px 0;
		line-height: 1;
	}

	.btn.ghost {
		background: #f5f7fa;
		color: #303133;
	}

	.btn.primary {
		background: #007aff;
		color: #ffffff;
	}
</style>
