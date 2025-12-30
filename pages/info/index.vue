<template>
	<view class="info-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-back" @click="goBack">
				<uni-icons type="back" size="20" color="#000"></uni-icons>
			</view>
			<view class="nav-title">信息</view>
		</view>
		
		<view class="page-content">
			<view class="card">
				<view class="card-title">待处理邀请</view>
				
				<view v-if="pendingInvites.length > 0">
					<view class="invite-item" v-for="item in pendingInvites" :key="item.invitationId" @click="goDetail(item, true)">
						<view class="invite-main">
							<view class="team-name">{{ item.teamName || '-' }}</view>
							<view class="right">
								<view class="role">角色: {{ getRoleText(item.role) }}</view>
								<button class="btn-delete" @click.stop="deleteInvite(item)">删除</button>
							</view>
						</view>
						<view class="invite-meta">
							<view class="meta-line">邀请人: {{ item.inviterName || '-' }}</view>
							<!-- <view class="meta-line">过期时间: {{ item.expireTime || '-' }}</view> -->
						</view>
					</view>
				</view>
				
				<view class="empty" v-else>
					<uni-icons type="info-filled" size="48" color="#dcdfe6"></uni-icons>
					<view class="empty-text">暂无待处理邀请</view>
				</view>

				<view class="section-divider"></view>

				<view class="card-title">邀请记录</view>
				<view v-if="invitedRecords.length > 0">
					<view class="invite-item" v-for="item in invitedRecords" :key="item.invitationId" @click="goDetail(item, false)">
						<view class="invite-main">
							<view class="team-left">
								<view class="team-name">{{ item.teamName || '-' }}</view>
								<view v-if="item.status === 'ACCEPTED'" class="status-tag accepted">已接受</view>
								<view v-else-if="item.status === 'REJECTED'" class="status-tag rejected">已拒绝</view>
							</view>
							<view class="right">
								<view class="role">角色: {{ getRoleText(item.role) }}</view>
							</view>
						</view>
						<view class="invite-meta">
							<view class="meta-line">邀请人: {{ item.inviterName || '-' }}</view>
							<!-- <view class="meta-line" v-if="item.expireTime">过期时间: {{ item.expireTime || '-' }}</view> -->
						</view>
					</view>
				</view>
				<view class="empty" v-else>
					<uni-icons type="info-filled" size="48" color="#dcdfe6"></uni-icons>
					<view class="empty-text">暂无受邀记录</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, onMounted } from 'vue'
	import { onShow } from '@dcloudio/uni-app'
	import { getToken } from '@/utils/auth'
	import { getMyPendingInvites, deleteInvitation, listTeamInvitations } from '@/api/team.js'
	
	const navBarHeight = ref(0)
	const pendingInvites = ref([])
	const invitedRecords = ref([])
	
	const getRoleText = (role) => {
		const roleMap = {
			'OWNER': '所有者',
			'ADMIN': '管理员',
			'MEMBER': '成员'
		}
		return roleMap[role] || '成员'
	}
	
	const goBack = () => {
		uni.navigateBack()
	}
	
	const goDetail = (item,isRead) => {
		if (!item || !item.invitationId) return
		uni.navigateTo({
			url: `/pages/info/detail?invitationId=${item.invitationId}&isRead=${isRead}&invitedUserId=${item.invitedUserId}`
		})
	}
	
	const deleteInvite = (item) => {
		if (!item || !item.invitationId) return
		uni.showModal({
			title: '删除信息',
			content: '确定删除该邀请信息吗？',
			success: async (r) => {
				if (!r.confirm) return
				const res = await deleteInvitation(item.invitationId)
				if (res.data.code === 200) {
					uni.showToast({ title: '已删除', icon: 'success' })
					await loadPendingInvites()
				} else {
					uni.showToast({ title: res.data.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}
	
	const loadPendingInvites = async () => {
		try {
			const res = await getMyPendingInvites()
			if (res.data.code === 200) {
				pendingInvites.value = res.data.data || []
			} else {
				pendingInvites.value = []
			}
		} catch (e) {
			pendingInvites.value = []
		}
	}

	const loadInvitedRecords = async () => {
		try {
			const res = await listTeamInvitations()
			if (res.data.code === 200) {
				const list = res.data.rows || []
				const pendingIds = new Set((pendingInvites.value || []).map(i => i && i.invitationId).filter(Boolean))
				invitedRecords.value = (list || []).filter(i => i && !pendingIds.has(i.invitationId))
			} else {
				invitedRecords.value = []
			}
		} catch (e) {
			invitedRecords.value = []
		}
	}
	
	onMounted(async () => {
		try {
			const res = await uni.getSystemInfo()
			const statusBarHeight = res.statusBarHeight
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48
			navBarHeight.value = statusBarHeight + defaultNavBarHeight
		} catch (e) {}
	})
	
	onShow(async () => {
		if (!getToken()) {
			uni.redirectTo({
				url: '/pages/login'
			})
			return
		}
		await loadPendingInvites()
		await loadInvitedRecords()
	})
</script>

<style scoped>
	.info-page {
		min-height: 100vh;
		background-color: #f5f7fb;
	}
	
	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #ffffff;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.nav-back {
		position: absolute;
		left: 12px;
		bottom: 10px;
		padding: 8px;
	}
	
	.nav-title {
		position: absolute;
		bottom: 10px;
		font-size: 18px;
		font-weight: 600;
		color: #303133;
	}
	
	.page-content {
		padding: 15px;
	}
	
	.card {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
	}
	
	.card-title {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
		margin-bottom: 12px;
	}

	.section-divider {
		height: 1px;
		background-color: #f0f0f0;
		margin: 14px 0;
	}
	
	.invite-item {
		padding: 12px 0;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.invite-item:last-child {
		border-bottom: none;
	}
	
	.invite-main {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
	}
	
	.team-name {
		font-size: 14px;
		font-weight: 600;
		color: #303133;
	}

	.team-left {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}

	.status-tag {
		flex: 0 0 auto;
		font-size: 11px;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 999px;
		line-height: 18px;
		height: 18px;
	}

	.status-tag.accepted {
		color: #16a34a;
		background: rgba(22, 163, 74, 0.10);
		border: 1px solid rgba(22, 163, 74, 0.18);
	}

	.status-tag.rejected {
		color: #ef4444;
		background: rgba(239, 68, 68, 0.10);
		border: 1px solid rgba(239, 68, 68, 0.18);
	}
	
	.right {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	
	.role {
		font-size: 12px;
		color: #909399;
	}
	
	.btn-delete {
		height: 26px;
		line-height: 26px;
		padding: 0 10px;
		background-color: transparent;
		color: #f56c6c;
		border: 1px solid #f56c6c;
		border-radius: 8px;
		font-size: 12px;
	}
	
	.invite-meta {
		font-size: 12px;
		color: #909399;
	}
	
	.meta-line {
		margin-top: 4px;
	}
	
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 25px 0;
	}
	
	.empty-text {
		margin-top: 10px;
		font-size: 13px;
		color: #909399;
	}
</style>
