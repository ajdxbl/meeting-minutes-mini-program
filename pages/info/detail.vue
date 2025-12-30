<template>
	<view class="info-detail-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-back" @click="goBack">
				<uni-icons type="back" size="20" color="#000"></uni-icons>
			</view>
			<view class="nav-title">邀请详情</view>
		</view>
		
		<view class="page-content">
			<view class="card" v-if="detail">
				<view class="team-header">
					<view class="team-name">{{ detail.teamName || '-' }}</view>
					<view v-if="detail.status == 'ACCEPTED'" class="status-tag accepted">已接受</view>
					<view v-else-if="detail.status == 'REJECTED'" class="status-tag rejected">已拒绝</view>
				</view>
				<view class="meta">邀请人: {{ detail.inviterName || '-' }}</view>
        <view class="meta" v-if="hasinvited">被邀请人: {{ detail.invitedName || '-' }}</view>
				<view class="meta">加入角色: {{ getRoleText(detail.role) }}</view>
				<!-- <view class="meta">过期时间: {{ detail.expireTime || '-' }}</view> -->
				<view class="meta">邀请码: {{ detail.inviteCode || '-' }}</view>

        <view class="trashBox" @click="deleteMessage" v-if="invitationId"><uni-icons type="trash" size="20" color="#f56c6c"></uni-icons></view>
			</view>
			
			<view class="card" v-else>
				<view class="empty">暂无详情</view>
			</view>
			
			<view class="actions" v-if="detail && isRead">
				<button class="btn" @click="acceptCurrentInvite" :disabled="accepting">接受邀请</button>
				<button class="btn-danger" @click="rejectCurrentInvite" :disabled="accepting">拒绝邀请</button>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, onMounted } from 'vue'
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import { getToken } from '@/utils/auth'
	import { acceptInvite, rejectInvite, getInvitationDetail, deleteInvitation, previewInvite } from '@/api/team.js'
	
	const navBarHeight = ref(0)
	const invitationId = ref(null)
  const invitedUserId = ref(null)
	const isRead = ref(false)
  const hasinvited = ref(true)
	const inviteCode = ref('')
	const detail = ref(null)
	const accepting = ref(false)
	
	const getRoleText = (role) => {
		const roleMap = {
			'OWNER': '所有者',
			'ADMIN': '管理员',
			'MEMBER': '成员'
		}
		return roleMap[role] || '成员'
	}
	
	const goBack = () => {
		try {
			const pages = getCurrentPages && getCurrentPages()
			if (pages && pages.length > 1) {
				uni.navigateBack({
					delta: 1,
					fail: () => {
						uni.switchTab({ url: '/pages/home/index' })
					}
				})
				return
			}
		} catch (e) {}
		uni.switchTab({ url: '/pages/home/index' })
	}
	
	const loadDetail = async () => {
		try {
			if (invitationId.value) {
				const res = await getInvitationDetail(invitationId.value,invitedUserId.value)
				if (res.data.code === 200) {
					detail.value = res.data.data
				} else {
					detail.value = null
				}
				return
			}
			if (inviteCode.value) {
				const res = await previewInvite(inviteCode.value)
				if (res.data.code === 200) {
					detail.value = { ...(res.data.data || {}), inviteCode: inviteCode.value }
				} else {
					detail.value = null
				}
				return
			}
			detail.value = null
		} catch (e) {
			detail.value = null
		}
	}
	
	const acceptCurrentInvite = async () => {
		if (!detail.value || !detail.value.inviteCode) return
		if (accepting.value) return
		accepting.value = true
		try {
			const res = await acceptInvite(detail.value.inviteCode)
			if (res.data.code === 200) {
				uni.showToast({ title: '已加入团队', icon: 'success' })
				setTimeout(() => {
          goBack()
				}, 800)
			} else {
				uni.showToast({ title: res.data.msg || '加入失败', icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: '加入失败', icon: 'none' })
		} finally {
			accepting.value = false
		}
	}

	const rejectCurrentInvite = async () => {
		if (!detail.value || !detail.value.inviteCode) return
		if (accepting.value) return
		uni.showModal({
			title: '拒绝邀请',
			content: '确定拒绝该邀请吗？',
			success: async (r) => {
				if (!r.confirm) return
				accepting.value = true
				try {
					const res = await rejectInvite(detail.value.inviteCode)
					if (res.data.code === 200) {
						uni.showToast({ title: '已拒绝', icon: 'success' })
						setTimeout(() => {
              goBack()
						}, 500)
					} else {
						uni.showToast({ title: res.data.msg || '拒绝失败', icon: 'none' })
					}
				} catch (e) {
					uni.showToast({ title: '拒绝失败', icon: 'none' })
				} finally {
					accepting.value = false
				}
			}
		})
	}
	
	const deleteMessage = async () => {
		if (!invitationId.value) return
		uni.showModal({
			title: '删除信息',
			content: '确定删除该邀请信息吗？',
			success: async (r) => {
				if (!r.confirm) return
				const res = await deleteInvitation(invitationId.value)
				if (res.data.code === 200) {
					uni.showToast({ title: '已删除', icon: 'success' })
					setTimeout(() => {
              goBack()
					}, 500)
				} else {
					uni.showToast({ title: res.data.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}
	
	onLoad((options) => {
		invitationId.value = options && options.invitationId ? options.invitationId : null
		isRead.value = options && (options.isRead === true || options.isRead === 'true' || options.isRead === 1 || options.isRead === '1')
    invitedUserId.value = options && options.invitedUserId ? options.invitedUserId : null
    hasinvited.value = true
    if(options && options.code) {
      inviteCode.value = options.code
      isRead.value = true
      hasinvited.value = false
    }
	})
	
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
			if (inviteCode.value) {
				uni.redirectTo({ url: `/pages/login?inviteCode=${encodeURIComponent(inviteCode.value)}` })
				return
			}
			uni.redirectTo({ url: '/pages/login' })
			return
		}
		await loadDetail()
	})
</script>

<style scoped>
	.info-detail-page {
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
		margin-bottom: 12px;
    position: relative;
	}
  
	.trashBox {
    position: absolute;
    right: 12px;
    top: 12px;
    cursor: pointer;
  }

	.team-name {
		font-size: 18px;
		font-weight: 600;
		color: #303133;
	}

	.team-header {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 10px;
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
	
	.meta {
		font-size: 13px;
		color: #909399;
		margin-top: 6px;
		word-break: break-all;
	}
	
	.actions {
		display: flex;
		gap: 10px;
	}
	
	.btn {
		flex: 1;
		height: 38px;
		line-height: 38px;
		background-color: #2979ff;
		color: #fff;
		border-radius: 10px;
		font-size: 14px;
	}
	
	.btn:disabled {
		opacity: 0.6;
	}
	
	.btn-danger {
		flex: 1;
		height: 38px;
		line-height: 38px;
		background-color: #f56c6c;
		color: #fff;
		border-radius: 10px;
		font-size: 14px;
	}
	
	.empty {
		font-size: 13px;
		color: #909399;
		text-align: center;
		padding: 10px 0;
	}
</style>
