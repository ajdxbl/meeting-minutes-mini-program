<template>
	<view class="team-manage-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-back" @click="goBack">
				<uni-icons type="back" size="20" color="#000"></uni-icons>
			</view>
			<view class="nav-title">团队管理</view>
		</view>
		
		<view class="page-content">
			<view class="team-info-card" v-if="teamDetail">
				<view class="team-info-more" @click="openTeamActions">
					<uni-icons type="more-filled" size="20" color="#606266"></uni-icons>
				</view>
				<view class="team-name">{{ teamDetail.teamName }}</view>
				<view class="team-meta">团队码: {{ teamDetail.teamCode }}</view>
				<view class="team-meta">我的角色: {{ getRoleText(myRole) }}</view>
			</view>
			
			<view v-if="canInvite" style="margin-bottom: 10px;">
				<view class="row" v-if="inviteCode">
					<view class="code-text">{{ inviteCode }}</view>
					<button class="btn-outline" @click="copyInviteCode">复制</button>
				</view>
				<view class="row" style="margin-top: 10px;">
					<button class="btn" @click="generateWechatInvite" :disabled="generatingInvite">微信链接邀请</button>
					<button v-if="inviteCode" class="btn-outline" open-type="share">分享</button>
				</view>
				<view class="row" style="margin-top: 10px;">
					<input class="input" v-model="invitePhone" placeholder="手机号邀请" />
					<button class="btn" @click="handleInviteByPhone">邀请</button>
				</view>
			</view>
			
			<view v-if="!isMember">
				<view class="card-title">成员管理</view>
				<view class="member-item" v-for="member in memberList" :key="member.memberId">
					<view class="member-main">
						<view class="member-name">{{ member.userName || '未知用户' }}</view>
						<view class="member-role">{{ getRoleText(member.role) }}</view>
					</view>
					<view class="member-actions" v-if="canOperateMember(member)">
						<button class="btn-outline" v-if="canSetAdmin(member)" @click="setMemberRole(member, 'ADMIN')">设为管理员</button>
						<button class="btn-outline" v-if="canSetMember(member)" @click="setMemberRole(member, 'MEMBER')">设为成员</button>
						<button class="btn-danger" v-if="canTransferOwner(member)" @click="transferOwner(member)">转让所有权</button>
					</view>
				</view>
				<view class="empty" v-if="memberList.length === 0">暂无成员</view>
			</view>
			

			
			<view class="jscard" v-if="canLeave">
				<button class="btn-danger" @click="leaveCurrentTeam">退出团队</button>
			</view>
			
			<view class="jscard" v-if="isOwner">
				<button class="btn-danger" @click="dissolveTeam">解散团队</button>
			</view>
		</view>
		
		<uni-popup ref="teamActionPopup" background-color="#fff" type="bottom" borderRadius="20px 20px 0 0 ">
			<view class="team-action-popup">
        <view v-if="canEditTeam" id="team-edit-card">
          <view class="card-title">团队信息</view>
            <view class="row">
              <input class="input" v-model="editTeamName" placeholder="团队名称" />
            </view>
            <view class="row" style="margin-top: 10px;">
              <input class="input" v-model="editDescription" placeholder="团队描述" />
            </view>
            <view class="row" style="margin-top: 10px;">
              <button class="btn" @click="closeTeamActions">取消</button>
              <button class="btn" @click="saveTeamInfo">保存修改</button>
            </view>
        </view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
	import { ref, computed, onMounted } from 'vue'
	import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
	import { getToken } from '@/utils/auth'
	import { getCurrentTeamId } from '@/utils/team.js'
	import { getTeamDetail, getTeamMembers, updateMemberRole, inviteByPhone, updateTeam, deleteTeam, transferTeam, leaveTeam, generateInviteCode } from '@/api/team.js'
	
	const navBarHeight = ref(0)
	const teamId = ref(null)
	const teamDetail = ref(null)
	const memberList = ref([])
	const myRole = ref('')
	
	const inviteCode = ref('')
	const invitePhone = ref('')
	const generatingInvite = ref(false)
	
	const editTeamName = ref('')
	const editDescription = ref('')
	const editTeamInfo = ref(false)
	const teamActionPopup = ref(null)
	
	const isOwner = computed(() => myRole.value === 'OWNER')
	const isAdmin = computed(() => myRole.value === 'ADMIN')
	const isMember = computed(() => myRole.value === 'MEMBER')
	
	const canInvite = computed(() => isOwner.value || isAdmin.value)
	const canEditTeam = computed(() => isOwner.value || isAdmin.value)
	const canLeave = computed(() => isAdmin.value || isMember.value)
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
	
	const openTeamActions = () => {
		teamActionPopup.value && teamActionPopup.value.open()
	}
	
	const closeTeamActions = () => {
		teamActionPopup.value && teamActionPopup.value.close()
	}
	
	const goEditTeamInfo = () => {
		closeTeamActions()
		editTeamInfo.value = true
		setTimeout(() => {
			const query = uni.createSelectorQuery()
			query.selectViewport().scrollOffset()
			query.select('#team-edit-card').boundingClientRect()
			query.exec((res) => {
				const viewport = res && res[0]
				const rect = res && res[1]
				if (!rect) return
				const scrollTop = (viewport && viewport.scrollTop) || 0
				uni.pageScrollTo({ scrollTop: scrollTop + rect.top - 10, duration: 300 })
			})
		}, 50)
	}
	
	const refreshRoleFromStorage = () => {
		const team = uni.getStorageSync('myTeams')
		myRole.value = ((team && (team.myRole || team.role)) || '').toString().toUpperCase()
	}
	
	const loadTeamBase = async () => {
		teamId.value = getCurrentTeamId()
		if (!teamId.value) {
			uni.redirectTo({
				url: '/pages/my/team'
			})
			return false
		}
		refreshRoleFromStorage()
		return true
	}
	
	const loadTeamDetail = async () => {
		const res = await getTeamDetail(teamId.value)
		if (res.data.code === 200) {
			teamDetail.value = res.data.data
			editTeamName.value = teamDetail.value.teamName || ''
			editDescription.value = teamDetail.value.description || ''
		} else {
			teamDetail.value = null
		}
	}
	
	const generateWechatInvite = async () => {
		if (generatingInvite.value) return
		if (!teamId.value) {
			uni.showToast({ title: '未选择团队', icon: 'none' })
			return
		}
		generatingInvite.value = true
		try {
			const res = await generateInviteCode({ teamId: teamId.value, role: 'MEMBER' })
			if (res.data.code === 200 && res.data.data && res.data.data.inviteCode) {
				inviteCode.value = res.data.data.inviteCode
				uni.showToast({ title: '邀请码已生成，请点击分享', icon: 'none' })
			} else {
				uni.showToast({ title: res.data.msg || '生成失败', icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: '生成失败', icon: 'none' })
		} finally {
			generatingInvite.value = false
		}
	}

	onShareAppMessage(() => {
		const code = inviteCode.value
		const teamName = (teamDetail.value && teamDetail.value.teamName) ? teamDetail.value.teamName : '团队'
		if (!code) {
			return {
				title: '团队管理',
				path: '/pages/team/manage'
			}
		}
		return {
			title: `邀请你加入${teamName}`,
			path: `/pages/info/detail?code=${encodeURIComponent(code)}`
		}
	})
	
	const loadMembers = async () => {
		const res = await getTeamMembers({ teamId: teamId.value, status: 'ACTIVE' })
		if (res.data.code === 200) {
			memberList.value = res.data.data || []
		} else {
			memberList.value = []
		}
	}
	
	const canOperateMember = (member) => {
		if (!member) return false
		if (member.role === 'OWNER') return false
		if (isOwner.value) return true
		if (isAdmin.value) return member.role === 'MEMBER'
		return false
	}
	
	const canSetAdmin = (member) => {
		return canOperateMember(member) && member.role !== 'ADMIN'
	}
	
	const canSetMember = (member) => {
		return canOperateMember(member) && member.role !== 'MEMBER'
	}
	
	const canTransferOwner = (member) => {
		return isOwner.value && member && member.role !== 'OWNER'
	}
	
	const setMemberRole = async (member, role) => {
		const roleUpper = (role || '').toString().toUpperCase()
		if (roleUpper !== 'ADMIN' && roleUpper !== 'MEMBER') return
		
		uni.showModal({
			title: '确认操作',
			content: `确定将 ${member.userName || '该成员'} 设置为 ${getRoleText(roleUpper)} 吗？`,
			success: async (r) => {
				if (!r.confirm) return
				const res = await updateMemberRole(member.memberId, roleUpper)
				if (res.data.code === 200) {
					uni.showToast({ title: '操作成功', icon: 'success' })
					loadMembers()
				} else {
					uni.showToast({ title: res.data.msg || '操作失败', icon: 'none' })
				}
			}
		})
	}
	
	const transferOwner = async (member) => {
		uni.showModal({
			title: '转让所有权',
			content: `确认将团队所有权转让给 ${member.userName || '该成员'} 吗？`,
			success: async (r) => {
				if (!r.confirm) return
				const res = await transferTeam(teamId.value, member.userId)
				if (res.data.code === 200) {
					uni.showToast({ title: '转让成功', icon: 'success' })
					await loadMembers()
					await loadTeamDetail()
					const team = uni.getStorageSync('myTeams')
					if (team && team.teamId) {
						team.myRole = 'ADMIN'
						team.role = 'ADMIN'
						uni.setStorageSync('myTeams', team)
					}
					refreshRoleFromStorage()
				} else {
					uni.showToast({ title: res.data.msg || '转让失败', icon: 'none' })
				}
			}
		})
	}
	
	const copyInviteCode = () => {
		if (!inviteCode.value) return
		uni.setClipboardData({
			data: inviteCode.value
		})
	}
	
	const handleInviteByPhone = async () => {
		if (!invitePhone.value) {
			uni.showToast({ title: '请输入手机号', icon: 'none' })
			return
		}
		const res = await inviteByPhone({ teamId: teamId.value, phone: invitePhone.value, role: 'MEMBER', inviterPhone: uni.getStorageSync('loginInfo').user.userName })
		if (res.data.code === 200) {
			uni.showToast({ title: '已发送邀请', icon: 'success' })
			invitePhone.value = ''
		} else {
			uni.showToast({ title: res.data.msg || '邀请失败', icon: 'none' })
		}
	}
	
	const saveTeamInfo = async () => {
		if (!editTeamName.value) {
			uni.showToast({ title: '请输入团队名称', icon: 'none' })
			return
		}
		const res = await updateTeam({
			teamId: teamId.value,
			teamName: editTeamName.value,
			description: editDescription.value,
      ownerId: teamDetail.value.ownerId,
			avatarUrl: teamDetail.value ? teamDetail.value.avatarUrl : undefined
		})
		if (res.data.code === 200) {
			uni.showToast({ title: '保存成功', icon: 'success' })
			await loadTeamDetail()
			const team = uni.getStorageSync('myTeams')
      closeTeamActions()
			if (team && team.teamId) {
				team.teamName = teamDetail.value.teamName
				uni.setStorageSync('myTeams', team)
			}
		} else {
			uni.showToast({ title: res.data.msg || '保存失败', icon: 'none' })
		}
	}
	
	const leaveCurrentTeam = async () => {
		uni.showModal({
			title: '退出团队',
			content: '确定退出当前团队吗？',
			success: async (r) => {
				if (!r.confirm) return
				const res = await leaveTeam(teamId.value)
				if (res.data.code === 200) {
					uni.showToast({ title: '已退出团队', icon: 'success' })
					uni.removeStorageSync('myTeams')
					setTimeout(() => {
						uni.switchTab({ url: '/pages/home/index' })
					}, 500)
				} else {
					uni.showToast({ title: res.data.msg || '退出失败', icon: 'none' })
				}
			}
		})
	}
	
	const dissolveTeam = async () => {
		uni.showModal({
			title: '解散团队',
			content: '解散后无法恢复，确定解散该团队吗？',
			success: async (r) => {
				if (!r.confirm) return
				const res = await deleteTeam(teamId.value)
				if (res.data.code === 200) {
					uni.showToast({ title: '团队已解散', icon: 'success' })
					uni.removeStorageSync('myTeams')
					setTimeout(() => {
						uni.switchTab({ url: '/pages/home/index' })
					}, 500)
				} else {
					uni.showToast({ title: res.data.msg || '解散失败', icon: 'none' })
				}
			}
		})
	}
	
	onMounted(async () => {
		try {
			const res = await uni.getSystemInfo()
			const statusBarHeight = res.statusBarHeight
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48
			navBarHeight.value = statusBarHeight + defaultNavBarHeight
		} catch (e) {}
		
		if (!getToken()) {
			uni.redirectTo({ url: '/pages/login' })
			return
		}
		
		const ok = await loadTeamBase()
		if (!ok) return
		await loadTeamDetail()
		await loadMembers()
	})
	
	onShow(async () => {
		if (!getToken()) return
		const ok = await loadTeamBase()
		if (!ok) return
		await loadTeamDetail()
		await loadMembers()
	})
</script>

<style scoped>
	.team-manage-page {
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
	
	.team-info-card {
		position: relative;
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
		margin-bottom: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
	}
	
	.team-info-more {
		position: absolute;
		right: 10px;
		top: 10px;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.team-name {
		font-size: 18px;
		font-weight: 600;
		color: #303133;
		margin-bottom: 6px;
	}
	
	.team-meta {
		font-size: 13px;
		color: #909399;
		margin-top: 4px;
	}
	
	.card {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
		margin-bottom: 12px;
	}
	
	.card-title {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
		margin-bottom: 12px;
	}
	
	.row {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	
	.input {
		flex: 1;
		height: 36px;
		border: 1px solid #ebeef5;
		border-radius: 8px;
		padding: 0 10px;
		font-size: 13px;
		background-color: #fff;
	}
	
	.btn {
		height: 36px;
		line-height: 36px;
		padding: 0 12px;
		background-color: #2979ff;
		color: #fff;
		border-radius: 8px;
		font-size: 13px;
	}
	
	.btn-outline {
		height: 30px;
		line-height: 30px;
		padding: 0 10px;
		background-color: transparent;
		color: #2979ff;
		border: 1px solid #2979ff;
		border-radius: 8px;
		font-size: 12px;
	}
	
	.btn-danger {
		height: 40px;
		line-height: 40px;
		padding: 0 10px;
		background-color: #f56c6c;
		color: #fff;
		border-radius: 8px;
		font-size: 12px;
	}
	
	.code-text {
		flex: 1;
		font-size: 13px;
		color: #303133;
		word-break: break-all;
	}
	
	.member-item {
		padding: 10px 0;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.member-item:last-child {
		border-bottom: none;
	}
	
	.member-main {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
	}
	
	.member-name {
		font-size: 14px;
		color: #303133;
		font-weight: 500;
	}
	
	.member-role {
		font-size: 12px;
		color: #909399;
	}
	
	.member-actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	
	.empty {
		font-size: 13px;
		color: #909399;
		text-align: center;
		padding: 10px 0;
	}
	
	.team-action-popup {
		padding: 14px 16px 20px 16px;
	}
	
	.team-action-popup__title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 16px;
		font-weight: 600;
		color: #303133;
		padding-bottom: 10px;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.team-action-item {
		padding: 14px 0;
		font-size: 14px;
		color: #303133;
	}
  .jscard {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: 80%;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
</style>
