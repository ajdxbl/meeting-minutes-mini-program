<template>
	<view class="member-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-title">团队</view>
		</view>
		
		<view class="page-content">
			<!-- 当前团队信息 -->
			<view class="team-info-card" v-if="currentTeamInfo">
				<view class="team-header">
					<view class="team-avatar" v-if="currentTeamInfo.avatarIcon">
						<view class="avatar-icon" :style="{ backgroundColor: currentTeamInfo.avatarIcon.bgColor }">
							<uni-icons :type="currentTeamInfo.avatarIcon.type" size="24" color="#fff"></uni-icons>
						</view>
					</view>
					<view class="team-avatar" v-else>
						<view class="avatar-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
							<uni-icons type="flag-filled" size="24" color="#fff"></uni-icons>
						</view>
					</view>
					<view class="team-info">
						<view class="team-name">{{ currentTeamInfo.teamName }}</view>
						<view class="team-code">团队码: {{ currentTeamInfo.teamCode }}</view>
					</view>
				</view>
			</view>
			
			<!-- 成员列表 -->
			<view class="member-section">
				<view class="section-header">
					<text class="section-title">成员列表 ({{ memberList.length }})</text>
				</view>
				
				<view class="member-list" v-if="memberList.length > 0">
					<view 
						class="member-item" 
						v-for="member in memberList" 
						:key="member.memberId"
					>
						<view class="member-avatar">
							<view class="avatar-placeholder">
								<uni-icons type="person-filled" size="24" color="#fff"></uni-icons>
							</view>
						</view>
						<view class="member-info">
							<view class="member-name">{{ member.userName || member.nickname || '未知用户' }}</view>
							<view class="member-meta">
								<text class="join-time">{{ formatJoinTime(member.joinTime) }}</text>
							</view>
						</view>
						<view class="member-role" :class="getRoleClass(member.role)">
							{{ getRoleText(member.role) }}
						</view>
					</view>
				</view>
				
				<view class="empty-state" v-else>
					<uni-icons type="info-filled" size="60" color="#dcdfe6"></uni-icons>
					<text class="empty-text">暂无成员</text>
				</view>
			</view>
		</view>

		<uni-popup ref="teamPickerPopup" type="bottom" background-color="#fff" borderRadius="16px 16px 0 0">
			<view class="team-picker">
				<view class="team-picker__header">
					<view class="team-picker__title">选择团队</view>
					<uni-icons type="closeempty" size="22" color="#303133" @click="closeTeamPicker"></uni-icons>
				</view>
				<view class="team-picker__body">
					<view v-if="teamListLoading" class="team-picker__loading">加载中...</view>
					<view v-else-if="teamList.length === 0" class="team-picker__empty">暂无可用团队</view>
					<view v-else class="team-picker__list">
						<view class="team-picker__item" v-for="team in teamList" :key="team.teamId" @click="selectTeam(team)">
							<view class="team-picker__name">{{ team.teamName }}</view>
							<view class="team-picker__code">团队码: {{ team.teamCode }}</view>
						</view>
					</view>
				</view>
				<view class="team-picker__footer">
					<button class="team-picker__btn" type="button" @click="gotoTeamManage">管理团队</button>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
	import { ref, onMounted } from 'vue'
	import { onShow } from '@dcloudio/uni-app'
	import { getCurrentTeamId } from '@/utils/team.js'
	import { getTeamMembers, getMyTeams } from '@/api/team.js'
	import { getToken } from '@/utils/auth'
	
	const navBarHeight = ref(0)
	const memberList = ref([])
	const currentTeamInfo = ref(null)
	const teamPickerPopup = ref(null)
	const teamList = ref([])
	const teamListLoading = ref(false)
	
	const getRoleText = (role) => {
		const roleMap = {
			'OWNER': '所有者',
			'ADMIN': '管理员',
			'MEMBER': '成员'
		}
		return roleMap[role] || '成员'
	}

	const loadTeamList = async () => {
		teamListLoading.value = true
		try {
			const res = await getMyTeams()
			if (res.data.code === 200) {
				const data = res.data.data || {}
				const allTeams = [
					...(data.ownedTeams || []),
					...(data.joinedTeams || [])
				]
				teamList.value = allTeams
			} else {
				teamList.value = []
			}
		} catch (e) {
			teamList.value = []
		} finally {
			teamListLoading.value = false
		}
	}

	const openTeamPicker = async () => {
		try {
			teamPickerPopup.value && teamPickerPopup.value.open()
		} catch (e) {}
		await loadTeamList()
	}

	const closeTeamPicker = () => {
		try {
			teamPickerPopup.value && teamPickerPopup.value.close()
		} catch (e) {}
	}

	const selectTeam = async (team) => {
		if (!team || !team.teamId) return
		try {
			uni.setStorageSync('myTeams', team)
		} catch (e) {}
		closeTeamPicker()
		await loadCurrentTeamInfo()
		await loadMemberList()
	}

	const gotoTeamManage = () => {
		closeTeamPicker()
		uni.navigateTo({
			url: '/pages/my/team'
		})
	}
	
	const getRoleClass = (role) => {
		return {
			'role-owner': role === 'OWNER',
			'role-admin': role === 'ADMIN',
			'role-member': role === 'MEMBER'
		}
	}
	
	const formatJoinTime = (time) => {
		if (!time) return ''
		const date = new Date(time)
		const now = new Date()
		const diff = now - date
		const days = Math.floor(diff / (1000 * 60 * 60 * 24))
		
		if (days === 0) return '今天加入'
		if (days === 1) return '昨天加入'
		if (days < 30) return `${days}天前加入`
		if (days < 365) return `${Math.floor(days / 30)}个月前加入`
		return `${Math.floor(days / 365)}年前加入`
	}
	
	const loadCurrentTeamInfo = async () => {
		const teamId = getCurrentTeamId()
		if (!teamId) {
			currentTeamInfo.value = null
			return
		}
		
		try {
			const res = await getMyTeams()
			if (res.data.code === 200) {
				const data = res.data.data
				const allTeams = [
					...(data.ownedTeams || []),
					...(data.joinedTeams || [])
				]
				
				const team = allTeams.find(t => t.teamId === teamId)
				if (team) {
					// 解析头像
					let avatarIcon = null
					if (team.avatarUrl) {
						try {
							const parsed = JSON.parse(team.avatarUrl)
							if (parsed.type && parsed.bgColor) {
								avatarIcon = parsed
							}
						} catch (e) {}
					}
					
					currentTeamInfo.value = {
						...team,
						avatarIcon
					}
				}
			}
		} catch (error) {
			console.error('加载团队信息失败:', error)
		}
	}
	
	const loadMemberList = async () => {
		const teamId = getCurrentTeamId()
		
		// 如果是个人空间，跳转到团队页面
		if (!teamId) {
			openTeamPicker()
			return
		}
		
		try {
			const res = await getTeamMembers({ teamId, status: 'ACTIVE' })
			
			if (res.data.code === 200) {
				memberList.value = res.data.rows || []
			} else {
				console.error('加载成员列表失败:', res.data.msg)
				memberList.value = []
			}
		} catch (error) {
			console.error('加载成员列表失败:', error)
			memberList.value = []
		}
	}
	
	onMounted(async () => {
		try {
			const res = await uni.getSystemInfo()
			const statusBarHeight = res.statusBarHeight
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48
			navBarHeight.value = statusBarHeight + defaultNavBarHeight
		} catch (error) {
			console.error('获取设备信息失败:', error)
		}
		
		// 检查登录状态
		if (!getToken()) {
			uni.redirectTo({
				url: '/pages/login'
			})
			return
		}
		
		// 检查是否在团队空间
		const teamId = getCurrentTeamId()
		if (!teamId) {
			openTeamPicker()
			return
		}
		
		loadCurrentTeamInfo()
		loadMemberList()
	})
	
	onShow(() => {
		memberList.value = []
		currentTeamInfo.value = null
		teamList.value = []
		teamListLoading.value = false

		// 检查是否切换了团队
		const teamId = getCurrentTeamId()
		if (!teamId) {
			openTeamPicker()
			return
		}
		
		loadCurrentTeamInfo()
		loadMemberList()
	})
</script>

<style scoped>
	.member-page {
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
	
	/* 团队信息卡片 */
	.team-info-card {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
		margin-bottom: 15px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
	}
	
	.team-header {
		display: flex;
		align-items: center;
	}
	
	.team-avatar {
		width: 50px;
		height: 50px;
		margin-right: 12px;
		flex-shrink: 0;
	}
	
	.avatar-icon {
		width: 100%;
		height: 100%;
		border-radius: 10px;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.team-info {
		flex: 1;
	}
	
	.team-name {
		font-size: 18px;
		font-weight: 600;
		color: #303133;
		margin-bottom: 4px;
	}
	
	.team-code {
		font-size: 13px;
		color: #909399;
	}
	
	/* 成员列表 */
	.member-section {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
	}
	
	.section-header {
		margin-bottom: 15px;
	}
	
	.section-title {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
	}
	
	.member-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	
	.member-item {
		display: flex;
		align-items: center;
		padding: 12px;
		background-color: #f5f7fa;
		border-radius: 8px;
	}
	
	.member-avatar {
		width: 45px;
		height: 45px;
		margin-right: 12px;
		flex-shrink: 0;
	}
	
	.avatar-placeholder {
		width: 100%;
		height: 100%;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.member-info {
		flex: 1;
		min-width: 0;
	}
	
	.member-name {
		font-size: 15px;
		font-weight: 500;
		color: #303133;
		margin-bottom: 4px;
	}
	
	.member-meta {
		font-size: 12px;
		color: #909399;
	}
	
	.member-role {
		padding: 4px 12px;
		border-radius: 12px;
		font-size: 12px;
		font-weight: 500;
		flex-shrink: 0;
	}
	
	.role-owner {
		background-color: #fef0f0;
		color: #f56c6c;
	}
	
	.role-admin {
		background-color: #f0f9ff;
		color: #409eff;
	}
	
	.role-member {
		background-color: #f4f4f5;
		color: #909399;
	}
	
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 60px 20px;
	}
	
	.empty-text {
		font-size: 16px;
		color: #909399;
		margin-top: 15px;
	}

	.team-picker {
		padding: 14px 14px 18px 14px;
	}

	.team-picker__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 12px;
	}

	.team-picker__title {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
	}

	.team-picker__body {
		max-height: 55vh;
		overflow: auto;
		padding: 4px 0;
	}

	.team-picker__loading,
	.team-picker__empty {
		padding: 28px 0;
		text-align: center;
		color: #909399;
		font-size: 14px;
	}

	.team-picker__list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.team-picker__item {
		padding: 12px;
		border-radius: 10px;
		background-color: #f5f7fa;
	}

	.team-picker__name {
		font-size: 15px;
		font-weight: 600;
		color: #303133;
	}

	.team-picker__code {
		margin-top: 6px;
		font-size: 12px;
		color: #909399;
	}

	.team-picker__footer {
		padding-top: 12px;
	}

	.team-picker__btn {
		width: 100%;
		height: 42px;
		line-height: 42px;
		border-radius: 10px;
		font-size: 14px;
		color: #ffffff;
		background-color: #4f84ff;
	}
</style>
