<template>
	<view class="team-page">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="nav-back" @click="goBack">
				<uni-icons type="back" size="20" color="#000"></uni-icons>
			</view>
			<view class="nav-title">团队</view>
		</view>
		
		<view class="page-content">
			<!-- 团队列表 -->
			<view class="team-section">
				<view class="section-header">
					<text class="section-title">切换团队</text>
					<view class="create-btn" @click="showCreateDialog">
						<uni-icons type="plus" size="18" color="#4f84ff"></uni-icons>
						<text>创建团队</text>
					</view>
				</view>
				
				<view class="team-list">
					<!-- 个人选项 -->
					<view 
						class="team-item" 
						:class="{ 'active': currentTeamId === null }"
						@click="switchTeam({teamId: null})"
					>
						<view class="team-avatar">
							<view class="avatar-icon-display" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
								<uni-icons type="person-filled" size="30" color="#fff"></uni-icons>
							</view>
						</view>
						<view class="team-info">
							<view class="team-name">个人</view>
							<view class="team-desc">个人空间</view>
						</view>
						<view class="team-check" v-if="currentTeamId === null">
							<uni-icons type="checkmarkempty" size="24" color="#4f84ff"></uni-icons>
						</view>
					</view>
					
					<!-- 团队列表 -->
					<view 
						class="team-item" 
						v-for="team in teamList" 
						:key="team.teamId"
						:class="{ 'active': currentTeamId === team.teamId }"
						@click="switchTeam(team)"
					>
						<view class="team-avatar">
							<view v-if="team.avatarIcon" class="avatar-icon-display" :style="{ backgroundColor: team.avatarIcon.bgColor }">
								<uni-icons :type="team.avatarIcon.type" size="30" color="#fff"></uni-icons>
							</view>
							<image v-else-if="team.avatarUrl && !team.avatarIcon" :src="team.avatarUrl" mode="aspectFill"></image>
							<view v-else class="avatar-placeholder">
								<uni-icons type="person-filled" size="30" color="#fff"></uni-icons>
							</view>
						</view>
						<view class="team-info">
							<view class="team-name">{{ team.teamName }}</view>
							<view class="team-desc" v-if="team.description">{{ team.description }}</view>
							<view class="team-meta">
								<text class="team-code">团队码: {{ team.teamCode }}</text>
							</view>
              <view class="team-meta">
								<text class="team-role">{{ getRoleText(team.role) }}</text>
							</view>
						</view>
						<view class="team-check" v-if="currentTeamId === team.teamId">
							<uni-icons type="checkmarkempty" size="24" color="#4f84ff"></uni-icons>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 创建团队弹窗组件 -->
		<create-team-dialog ref="createDialogRef" @success="handleCreateSuccess"></create-team-dialog>
		
		<up-toast ref="uToastRef"></up-toast>
	</view>
</template>

<script setup>
	import { ref, onMounted } from 'vue'
	import { onShow } from '@dcloudio/uni-app'
	import { useAuthStore } from '@/store/index.js'
	import { getMyTeams } from '@/api/team.js'
	import CreateTeamDialog from '@/components/create-team-dialog/create-team-dialog.vue'
	
	const navBarHeight = ref(0)
	const userStore = useAuthStore()
	const teamList = ref([])
	const createDialogRef = ref(null)
	const uToastRef = ref(null)
	const currentTeamId = ref(null)  // 当前选中的团队ID，null表示个人
	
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
	
	const getRoleText = (role) => {
		const roleMap = {
			'OWNER': '所有者',
			'ADMIN': '管理员',
			'MEMBER': '成员'
		}
		return roleMap[role] || '成员'
	}
	
	const showCreateDialog = () => {
		createDialogRef.value.open()
	}
	
	const handleCreateSuccess = (data) => {
		// 创建成功后刷新列表
		setTimeout(() => {
			loadTeamList()
		}, 500)
	}
	
	const switchTeam = (team) => {
		if (currentTeamId.value === team.teamId) {
			// 已经是当前团队，不需要切换
			return
		}
		
		// 保存当前团队ID到本地存储
		if (team.teamId === null) {
			uni.removeStorageSync('myTeams')
		} else {
			uni.setStorageSync('myTeams', team)
		}
		
		currentTeamId.value = team.teamId
		
		uni.showToast({
			title: team.teamId === null ? '已切换到个人空间' : '已切换团队',
			icon: 'success',
			duration: 1500
		})
		
		// 延迟返回首页，让用户看到提示
		setTimeout(() => {
			uni.switchTab({
				url: '/pages/home/index'
			})
		}, 1500)
	}
	
	const loadTeamList = async () => {
		try {
			const res = await getMyTeams()
			
			if (res.data.code === 200) {
				const data = res.data.data
				// 合并我创建的和我加入的团队
				const allTeams = [
					...(data.ownedTeams || []),
					...(data.joinedTeams || [])
				]
				
				// 添加 role 字段和解析 avatarUrl
				teamList.value = allTeams.map(team => {
					let avatarIcon = null
					// 尝试解析 avatarUrl 为图标信息
					if (team.avatarUrl) {
						try {
							const parsed = JSON.parse(team.avatarUrl)
							if (parsed.type && parsed.bgColor) {
								avatarIcon = parsed
							}
						} catch (e) {
							// 如果解析失败，说明是普通URL，保持原样
						}
					}
					
					return {
						...team,
						role: team.myRole || team.role,
						avatarIcon: avatarIcon
					}
				})
			} else {
				console.error('加载团队列表失败:', res.data.msg)
				teamList.value = []
			}
		} catch (error) {
			console.error('加载团队列表失败:', error)
			teamList.value = []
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
		
		// 加载当前选中的团队ID
		const savedTeamId = uni.getStorageSync('myTeams')
		currentTeamId.value = savedTeamId || null
	})
	
	onShow(() => {
		loadTeamList()
	})
</script>

<style scoped>
	.team-page {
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
		left: 15px;
		bottom: 10px;
		padding: 5px;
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
	
	.team-section {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 15px;
	}
	
	.section-header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 15px;
	}
	
	.section-title {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
	}
	
	.create-btn {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 4px;
		padding: 6px 12px;
		background-color: #e3ecff;
		border-radius: 16px;
	}
	
	.create-btn text {
		font-size: 13px;
		color: #4f84ff;
	}
	
	.team-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	
	.team-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 12px;
		background-color: #f5f7fa;
		border-radius: 8px;
		transition: all 0.3s;
	}
	
	.team-item:active {
		background-color: #e8eaf0;
	}
	
	.team-item.active {
		background-color: #e3ecff;
		border: 1px solid #4f84ff;
	}
	
	.team-avatar {
		width: 50px;
		height: 50px;
		border-radius: 8px;
		overflow: hidden;
		margin-right: 12px;
		flex-shrink: 0;
	}
	
	.team-avatar image {
		width: 100%;
		height: 100%;
	}
	
	.avatar-icon-display {
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		border-radius: 8px;
	}
	
	.avatar-placeholder {
		width: 100%;
		height: 100%;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.team-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	
	.team-name {
		font-size: 16px;
		font-weight: 600;
		color: #303133;
	}
	
	.team-desc {
		font-size: 13px;
		color: #909399;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	
	.team-meta {
		display: flex;
		flex-direction: row;
		gap: 12px;
		font-size: 12px;
		color: #c0c4cc;
	}
	
	.team-code {
		color: #909399;
	}
	
	.team-role {
		color: #4f84ff;
	}
	
	.team-check {
		margin-left: 8px;
		display: flex;
		align-items: center;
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
	
	.empty-hint {
		font-size: 13px;
		color: #c0c4cc;
		margin-top: 8px;
	}
</style>
