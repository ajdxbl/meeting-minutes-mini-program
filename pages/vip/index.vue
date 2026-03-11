<template>
	<view class="vip-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-left" @click="goBack">
				<uni-icons type="left" size="20" color="#111827"></uni-icons>
			</view>
			<view class="nav-title">配额方案</view>
		</view>

		<view class="page-content">
			<view class="intro">
				<view class="intro-title">为你的内容处理加点“余量”</view>
				<view class="intro-subtitle">选择方案后将增加可用时长与字数；可在“我的-配额”随时查看</view>
			</view>

			<view class="seg">
				<view class="seg-item" :class="{ 'seg-item--active': selectedPlan === 'month' }" @click="selectPlan('month')">
					月度方案
				</view>
				<view class="seg-item" :class="{ 'seg-item--active': selectedPlan === 'year' }" @click="selectPlan('year')">
					年度方案
				</view>
			</view>

			<view class="plan-panel">
				<view class="plan-panel__top">
					<view class="plan-panel__name">{{ planName }}</view>
					<view class="plan-panel__price">
						<text class="plan-panel__price-main">{{ planPrice }}</text>
						<text class="plan-panel__price-sub">{{ planDuration }}</text>
					</view>
				</view>
				<view class="plan-panel__desc">{{ planDesc }}</view>
				<view class="plan-panel__list">
					<view class="plan-panel__item">
						<uni-icons type="checkbox-filled" size="14" color="#0ea5a4"></uni-icons>
						<text>{{ planBenefit1 }}</text>
					</view>
					<view class="plan-panel__item">
						<uni-icons type="checkbox-filled" size="14" color="#0ea5a4"></uni-icons>
						<text>{{ planBenefit2 }}</text>
					</view>
					<view class="plan-panel__item">
						<uni-icons type="checkbox-filled" size="14" color="#0ea5a4"></uni-icons>
						<text>支持多格式导出（DOCX / TXT / 思维导图）</text>
					</view>
				</view>
			</view>

			<view class="benefits-title">包含能力</view>
			<view class="benefits-list">
				<view class="benefit-row">
					<view class="benefit-dot"></view>
					<view class="benefit-text">长音视频转写与分段校对</view>
				</view>
				<view class="benefit-row">
					<view class="benefit-dot"></view>
					<view class="benefit-text">会议摘要、行动项、重点提炼</view>
				</view>
				<view class="benefit-row">
					<view class="benefit-dot"></view>
					<view class="benefit-text">导出与分享（微信内打开/发送）</view>
				</view>
			</view>

			<view class="footer-space"></view>
		</view>

		<view class="buy-bar">
			<view class="buy-main" @click="buyNow">确认选择 · {{ planName }} {{ planPrice }}</view>
			<view class="buy-tips">点击即视为同意《付费服务协议》</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, computed, onMounted } from 'vue'
	import { getToken } from '@/utils/auth'

	const navBarHeight = ref(0)
	const selectedPlan = ref('year')

	const selectedPriceText = computed(() => (selectedPlan.value === 'year' ? '¥99' : '¥29'))
	const planName = computed(() => (selectedPlan.value === 'year' ? '年度方案' : '月度方案'))
	const planPrice = computed(() => (selectedPlan.value === 'year' ? '¥99' : '¥29'))
	const planDuration = computed(() => (selectedPlan.value === 'year' ? '12个月' : '1个月'))
	const planDesc = computed(() => (selectedPlan.value === 'year' ? '适合长期高频使用，平均成本更低' : '适合短期集中使用，随用随停'))
	const planBenefit1 = computed(() => (selectedPlan.value === 'year' ? '每月追加 10 小时 AI 时长' : '额外获得 2 小时 AI 时长'))
	const planBenefit2 = computed(() => (selectedPlan.value === 'year' ? '每月追加 10 万 AI 字数' : '额外获得 2 万 AI 字数'))

	const goBack = () => {
		uni.navigateBack()
	}

	const selectPlan = (plan) => {
		selectedPlan.value = plan
	}

	const buyNow = () => {
		if (!getToken()) {
			uni.redirectTo({ url: '/pages/login' })
			return
		}
		uni.showToast({ title: '待接入支付', icon: 'none' })
	}

	onMounted(async () => {
		try {
			const res = await uni.getSystemInfo()
			const statusBarHeight = res.statusBarHeight
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48
			navBarHeight.value = statusBarHeight + defaultNavBarHeight
		} catch (e) {}
	})
</script>

<style scoped>
	.vip-page {
		min-height: 100vh;
		background: linear-gradient(180deg, rgba(236, 254, 255, 1) 0%, rgba(245, 247, 251, 1) 44%);
	}

	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #111827;
	}

	.nav-left {
		position: absolute;
		left: 12px;
		bottom: 10px;
		width: 36px;
		height: 36px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: rgba(15, 23, 42, 0.06);
	}

	.nav-title {
		position: absolute;
		bottom: 14px;
		font-size: 16px;
		font-weight: 700;
		color: #0f172a;
	}

	.page-content {
		padding: 14px;
	}

	.intro {
		padding: 14px;
		border-radius: 16px;
		background-color: rgba(255, 255, 255, 0.9);
		border: 1px solid rgba(14, 165, 164, 0.12);
		box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
	}

	.intro-title {
		font-size: 16px;
		font-weight: 800;
		color: #0f172a;
	}

	.intro-subtitle {
		margin-top: 8px;
		font-size: 12px;
		color: #64748b;
		line-height: 1.4;
	}

	.seg {
		margin-top: 12px;
		padding: 4px;
		border-radius: 14px;
		background-color: rgba(15, 23, 42, 0.05);
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4px;
	}

	.seg-item {
		height: 34px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		font-weight: 700;
		color: #475569;
	}

	.seg-item--active {
		background-color: #ffffff;
		color: #0f172a;
		box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08);
	}

	.plan-panel {
		margin-top: 12px;
		padding: 14px;
		border-radius: 16px;
		background-color: rgba(255, 255, 255, 0.96);
		border: 1px solid rgba(37, 99, 235, 0.10);
		box-shadow: 0 12px 26px rgba(15, 23, 42, 0.06);
	}

	.plan-panel__top {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.plan-panel__name {
		font-size: 15px;
		font-weight: 800;
		color: #0f172a;
	}

	.plan-panel__price {
		display: flex;
		flex-direction: row;
		align-items: baseline;
		gap: 8px;
	}

	.plan-panel__price-main {
		font-size: 22px;
		font-weight: 900;
		color: #2563eb;
		line-height: 1;
	}

	.plan-panel__price-sub {
		font-size: 12px;
		color: #64748b;
	}

	.plan-panel__desc {
		margin-top: 8px;
		font-size: 12px;
		color: #64748b;
	}

	.plan-panel__list {
		margin-top: 12px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.plan-panel__item {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: #334155;
	}

	.benefits-title {
		margin-top: 18px;
		font-size: 14px;
		font-weight: 800;
		color: #0f172a;
	}

	.benefits-list {
		margin-top: 10px;
		padding: 12px;
		border-radius: 16px;
		background-color: rgba(255, 255, 255, 0.9);
		border: 1px solid rgba(15, 23, 42, 0.06);
	}

	.benefit-row {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		gap: 10px;
		padding: 8px 0;
	}

	.benefit-dot {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		margin-top: 6px;
		background: linear-gradient(135deg, #0ea5a4 0%, #2563eb 100%);
		flex-shrink: 0;
	}

	.benefit-text {
		flex: 1;
		font-size: 12px;
		color: #334155;
		line-height: 1.5;
	}

	.footer-space {
		height: 92px;
	}

	.buy-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 12px 14px 10px 14px;
		background-color: rgba(255, 255, 255, 0.95);
		border-top: 1px solid rgba(17, 24, 39, 0.06);
		backdrop-filter: blur(8px);
	}

	.buy-main {
		height: 44px;
		border-radius: 999px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #ffffff;
		font-weight: 800;
		background: linear-gradient(135deg, #0ea5a4 0%, #2563eb 100%);
	}

	.buy-tips {
		margin-top: 8px;
		text-align: center;
		font-size: 11px;
		color: #6b7280;
	}
</style>
