<template>
	<view class="vip-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-left" @click="goBack">
				<uni-icons type="left" size="20" color="#111827"></uni-icons>
			</view>
			<view class="nav-title">配额方案</view>
		</view>

		<view class="page-content">

			<view class="seg">
				<view
					v-for="t in planTabs"
					:key="t.value"
					class="seg-item"
					:class="{ 'seg-item--active': selectedPlan === t.value }"
					@click="selectPlan(t.value)"
				>
					{{ t.label }}
				</view>
			</view>
			<view class="empty-tip" v-if="cardsLoading">方案加载中...</view>
			<view class="empty-tip" v-else-if="planTabs.length === 0">暂无可用方案</view>

			<view class="plan-panel" v-if="planTabs.length > 0">
				<view class="plan-panel__top">
					<view class="plan-panel__name">{{ planName }}</view>
					<view class="plan-panel__price">
						<text class="plan-panel__price-main">{{ planPrice }}</text>
						<text class="plan-panel__price-sub">{{ planDuration }}</text>
					</view>
				</view>
				<view class="plan-panel__desc">{{ planDesc }}</view>
				<view class="plan-panel__list">
					<view class="plan-panel__item" v-if="planBenefit1">
						<uni-icons type="checkbox-filled" size="14" color="#0ea5a4"></uni-icons>
						<text>{{ planBenefit1 }}</text>
					</view>
					<view class="plan-panel__item" v-if="planBenefit2">
						<uni-icons type="checkbox-filled" size="14" color="#0ea5a4"></uni-icons>
						<text>{{ planBenefit2 }}</text>
					</view>
				</view>
			</view>

			<view class="benefits-title">会员能力对照</view>
			<view class="benefits-list benefits-compare">
				<view class="compare-header">
					<view class="compare-cell compare-cell--left">普通用户</view>
					<view class="compare-cell compare-cell--right">会员</view>
				</view>
				<view class="compare-row">
					<view class="compare-cell compare-cell--left">平台能力：拥有平台全部能力（转写 / 摘要 / 导出等）</view>
					<view class="compare-cell compare-cell--right">平台能力：拥有平台全部能力（转写 / 摘要 / 导出等）</view>
				</view>
				<view class="compare-row">
					<view class="compare-cell compare-cell--left">广告：需观看激励视频</view>
					<view class="compare-cell compare-cell--right">广告：免广告</view>
				</view>
				<view class="compare-row">
					<view class="compare-cell compare-cell--left">上传使用：上传次数有限制</view>
					<view class="compare-cell compare-cell--right">上传使用：无限制上传使用</view>
				</view>
			</view>

			<view class="footer-space"></view>
		</view>

		<view class="buy-bar">
			<view class="buy-agreement" @click="openAgreement">
				点击查看<text class="buy-agreement__link">《付费服务协议》</text>
			</view>
			<view class="buy-main" @click="buyNow">确认选择</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, computed, onMounted } from 'vue'
	import { getToken } from '@/utils/auth'
	import { getMembershipCards, createMembershipOrder } from '@/api/my.js'

	const navBarHeight = ref(0)
	const cards = ref([])
	const cardsLoading = ref(false)
	const selectedPlan = ref('')
	const creatingOrder = ref(false)

	const cardTypeLabel = (type) => {
		if (type === 'MONTH') return '月度方案'
		if (type === 'QUARTER') return '季度方案'
		if (type === 'YEAR') return '年度方案'
		return type || '方案'
	}

	const planTabs = computed(() => {
		const order = ['MONTH', 'QUARTER', 'YEAR']
		const types = Array.from(new Set((cards.value || []).map(c => c && c.cardType).filter(Boolean)))
		types.sort((a, b) => order.indexOf(a) - order.indexOf(b))
		return types.map(t => ({ value: t, label: cardTypeLabel(t) }))
	})

	const selectedCard = computed(() => {
		return (cards.value || []).find(c => c && c.cardType === selectedPlan.value) || null
	})

	const planName = computed(() => {
		const c = selectedCard.value
		return (c && c.cardName) ? c.cardName : cardTypeLabel(selectedPlan.value)
	})
	const planPrice = computed(() => {
		const c = selectedCard.value
		const p = c && c.price !== undefined && c.price !== null ? c.price : ''
		return p === '' ? '¥--' : `¥${p}`
	})
	const planDuration = computed(() => {
		const c = selectedCard.value
		const m = c && c.durationMonths !== undefined && c.durationMonths !== null ? c.durationMonths : ''
		return m === '' ? '--个月' : `${m}个月`
	})
	const planDesc = computed(() => {
		const c = selectedCard.value
		return (c && c.description) ? c.description : ''
	})
	const planBenefit1 = computed(() => {
		const c = selectedCard.value
		const m = c && c.durationMonths !== undefined && c.durationMonths !== null ? c.durationMonths : ''
		return m === '' ? '' : `有效期 ${m} 个月`
	})
	const planBenefit2 = computed(() => {
		const c = selectedCard.value
		const op = c && c.originalPrice !== undefined && c.originalPrice !== null ? c.originalPrice : ''
		return op === '' ? '' : `原价 ¥${op}`
	})

	const goBack = () => {
		uni.navigateBack()
	}

	const selectPlan = (plan) => {
		selectedPlan.value = plan
	}

	const openAgreement = () => {
		uni.navigateTo({
			url: '/pages/agreement/index?type=paid_service'
		})
	}

	const buyNow = async () => {
		if (!getToken()) {
			uni.redirectTo({ url: '/pages/login' })
			return
		}
		if (planTabs.value.length === 0) {
			uni.showToast({ title: '暂无可选方案', icon: 'none' })
			return
		}
		const c = selectedCard.value
		const cardConfigId = c && c.id !== undefined && c.id !== null ? c.id : ''
		if (!cardConfigId) {
			uni.showToast({ title: '请选择方案', icon: 'none' })
			return
		}
		if (creatingOrder.value) return
		creatingOrder.value = true
		try {
			const res = await createMembershipOrder(cardConfigId)
			const payload = res && res.data ? res.data : null
			const data = payload && payload.data ? payload.data : null
			if (payload && (payload.code === 200 || payload.code === 201)) {
				uni.requestPayment({
					provider: 'wxpay',
					timeStamp: data && data.timeStamp ? data.timeStamp : '',
					nonceStr: data && data.nonceStr ? data.nonceStr : '',
					package: data && data.packageValue ? data.packageValue : '',
					signType: data && data.signType ? data.signType : '',
					paySign: data && data.paySign ? data.paySign : '',
					success: function (payRes) {
						console.log('success:' + JSON.stringify(payRes));
						uni.showToast({ title: '会员已开启', icon: 'none' })
						uni.setStorageSync('vip_pay_success', 1)
						uni.setStorageSync('isVip', true)
						setTimeout(() => {
							uni.navigateBack({
								delta: 1,
								fail: () => {
									uni.switchTab({ url: '/pages/my/index' })
								}
							})
						}, 800)
					},
					fail: function (err) {
						console.log('fail:' + JSON.stringify(err));
						uni.showToast({ title: '支付失败', icon: 'none' })
					}
				});
			} else {
				uni.showToast({ title: '创建订单失败', icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: '创建订单失败', icon: 'none' })
		} finally {
			creatingOrder.value = false
		}
	}

	onMounted(async () => {
		try {
			const res = await uni.getSystemInfo()
			const statusBarHeight = res.statusBarHeight
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48
			navBarHeight.value = statusBarHeight + defaultNavBarHeight
		} catch (e) {}

		if (cardsLoading.value) return
		cardsLoading.value = true
		try {
			const res = await getMembershipCards()
			const payload = res && res.data ? res.data : null
			if (payload && (payload.code === 200 || payload.code === 201)) {
				const list = Array.isArray(payload.rows)
					? payload.rows
					: (Array.isArray(payload.data) ? payload.data : [])
				cards.value = list.filter(c => !c || c.status === undefined || c.status === null ? true : Number(c.status) === 1)

				const types = planTabs.value.map(t => t.value)
				if (!selectedPlan.value || !types.includes(selectedPlan.value)) {
					if (types.includes('YEAR')) selectedPlan.value = 'YEAR'
					else selectedPlan.value = (types[0] || '')
				}
			}
		} catch (e) {
		} finally {
			cardsLoading.value = false
		}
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

	.empty-tip {
		margin-top: 10px;
		text-align: center;
		font-size: 12px;
		color: #64748b;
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

	.benefits-compare {
		padding: 10px;
	}

	.compare-header,
	.compare-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}

	.compare-header {
		padding-bottom: 8px;
		border-bottom: 1px solid rgba(15, 23, 42, 0.06);
		margin-bottom: 8px;
	}

	.compare-row {
		padding: 8px 0;
	}

	.compare-cell {
		padding: 10px 10px;
		border-radius: 12px;
		font-size: 12px;
		line-height: 1.5;
		color: #334155;
		background-color: rgba(15, 23, 42, 0.03);
	}

	.compare-header .compare-cell {
		background-color: rgba(37, 99, 235, 0.06);
		font-weight: 800;
		color: #0f172a;
		text-align: center;
		padding: 8px 10px;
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

	.buy-agreement {
		margin-bottom: 8px;
		text-align: center;
		font-size: 12px;
		color: #0f172a;
		font-weight: 600;
	}

	.buy-agreement__link {
		color: #2563eb;
		font-weight: 800;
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
