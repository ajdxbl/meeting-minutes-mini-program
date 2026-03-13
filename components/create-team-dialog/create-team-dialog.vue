<template>
	<uni-popup ref="popup" type="center">
		<view class="create-team-dialog">
			<view class="dialog-header">
				<text class="dialog-title">创建团队</text>
				<view class="dialog-close" @click="close">
					<uni-icons type="close" size="20" color="#909399"></uni-icons>
				</view>
			</view>
			<view class="dialog-content">
				<view class="form-item">
					<view class="form-label">
						<text class="required">*</text>
						<text>团队名称</text>
					</view>
					<input 
						class="form-input" 
						v-model="teamForm.teamName" 
						placeholder="请输入团队名称"
						maxlength="100"
					/>
				</view>
				<view class="form-item">
					<view class="form-label">团队描述</view>
					<textarea 
						class="form-textarea" 
						v-model="teamForm.description" 
						placeholder="请输入团队描述（可选）"
						maxlength="500"
						auto-height
					/>
				</view>
				<view class="form-item">
					<view class="form-label">团队头像</view>
					<view class="avatar-selector">
						<view 
							class="avatar-option" 
							v-for="(icon, index) in avatarIcons" 
							:key="index"
							:class="{ 'selected': teamForm.selectedAvatar === index }"
							@click="selectAvatar(index)"
						>
							<view class="avatar-icon" :style="{ backgroundColor: icon.bgColor }">
								<uni-icons :type="icon.type" size="28" color="#ffffff"></uni-icons>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="dialog-footer">
				<button class="dialog-btn cancel-btn" @click="close">取消</button>
				<button class="dialog-btn confirm-btn" @click="confirm">创建</button>
			</view>
		</view>
	</uni-popup>
</template>

<script setup>
	import { ref } from 'vue'
	import { useAuthStore } from '@/store/index.js'
	import { createTeam as createTeamApi } from '@/api/team.js'
	
	const popup = ref(null)
	const userStore = useAuthStore()
	
	// 预设头像图标
	const avatarIcons = [
		{ type: 'person-filled', bgColor: '#409EFF' },
		{ type: 'staff-filled', bgColor: '#67C23A' },
		{ type: 'contact-filled', bgColor: '#E6A23C' },
		{ type: 'flag-filled', bgColor: '#F56C6C' },
		{ type: 'star-filled', bgColor: '#909399' },
		{ type: 'heart-filled', bgColor: '#FF6B9D' },
		{ type: 'fire-filled', bgColor: '#FF7F00' },
		{ type: 'chatbubble-filled', bgColor: '#00CED1' },
		{ type: 'home-filled', bgColor: '#8B7355' },
		{ type: 'gear-filled', bgColor: '#708090' },
		{ type: 'wallet-filled', bgColor: '#DAA520' },
		{ type: 'cart-filled', bgColor: '#32CD32' }
	]
	
	const teamForm = ref({
		teamName: '',
		description: '',
		selectedAvatar: 0  // 默认选中第一个
	})
	
	// 定义事件
	const emit = defineEmits(['success', 'cancel'])
	
	// 选择头像
	const selectAvatar = (index) => {
		teamForm.value.selectedAvatar = index
	}
	
	// 打开弹窗
	const open = () => {
		// 重置表单
		teamForm.value = {
			teamName: '',
			description: '',
			selectedAvatar: 0
		}
		popup.value.open()
	}
	
	// 关闭弹窗
	const close = () => {
		popup.value.close()
		emit('cancel')
	}
	
	// 确认创建
	const confirm = async () => {
		if (!teamForm.value.teamName || !teamForm.value.teamName.trim()) {
			uni.showToast({
				title: '请输入团队名称',
				icon: 'none'
			})
			return
		}
		
		try {
			// 构建请求数据
			const selectedIcon = avatarIcons[teamForm.value.selectedAvatar]
			const requestData = {
				ownerId: userStore.userId,
				teamName: teamForm.value.teamName.trim(),
				// 将选中的图标信息作为avatarUrl，以JSON字符串形式传递
				avatarUrl: JSON.stringify({
					type: selectedIcon.type,
					bgColor: selectedIcon.bgColor
				})
			}
			
			// 添加可选字段
			if (teamForm.value.description && teamForm.value.description.trim()) {
				requestData.description = teamForm.value.description.trim()
			}
			
			const res = await createTeamApi(requestData)
			
			if (res.data.code === 200) {
				popup.value.close()
				uni.showToast({
					title: '创建成功',
					icon: 'success'
				})
				
				// 触发成功事件
				emit('success', res.data.data)
			} else {
				uni.showToast({
					title: res.data.msg || '创建失败',
					icon: 'none'
				})
			}
		} catch (error) {
			console.error('创建团队失败:', error)
			uni.showToast({
				title: '创建失败',
				icon: 'none'
			})
		}
	}
	
	// 暴露方法给父组件
	defineExpose({
		open,
		close
	})
</script>

<style scoped>
	.create-team-dialog {
		width: 600rpx;
		background-color: #ffffff;
		border-radius: 12px;
		overflow: hidden;
	}
	
	.dialog-header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		padding: 20px;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.dialog-title {
		font-size: 18px;
		font-weight: 600;
		color: #303133;
	}
	
	.dialog-close {
		padding: 4px;
	}
	
	.dialog-content {
		padding: 20px;
		max-height: 60vh;
		overflow-y: auto;
	}
	
	.form-item {
		margin-bottom: 20px;
	}
	
	.form-item:last-child {
		margin-bottom: 0;
	}
	
	.form-label {
		font-size: 14px;
		color: #606266;
		margin-bottom: 8px;
		display: flex;
		align-items: center;
	}
	
	.required {
		color: #f56c6c;
		margin-right: 4px;
	}
	
	.form-input {
		width: 100%;
		padding: 10px 12px;
		background-color: #f5f7fa;
		border-radius: 6px;
		font-size: 14px;
		border: 1px solid #dcdfe6;
		box-sizing: border-box;
		height: auto;
	}
	
	.form-input:focus {
		border-color: #4f84ff;
		background-color: #ffffff;
	}
	
	.form-textarea {
		width: 100%;
		padding: 10px 12px;
		background-color: #f5f7fa;
		border-radius: 6px;
		font-size: 14px;
		border: 1px solid #dcdfe6;
		min-height: 80px;
		box-sizing: border-box;
	}
	
	.form-textarea:focus {
		border-color: #4f84ff;
		background-color: #ffffff;
	}
	
	.dialog-footer {
		display: flex;
		flex-direction: row;
		gap: 12px;
		padding: 20px;
		border-top: 1px solid #f0f0f0;
	}
	
	.dialog-btn {
		flex: 1;
		padding: 12px 0;
		border-radius: 6px;
		font-size: 15px;
		border: none;
		line-height: 1;
	}
	
	.cancel-btn {
		background-color: #f5f7fa;
		color: #606266;
	}
	
	.confirm-btn {
		background-color: #4f84ff;
		color: #ffffff;
	}
	
	.dialog-btn::after {
		border: none;
	}
	
	/* 头像选择器样式 */
	.avatar-selector {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
		padding: 8px 0;
	}
	
	.avatar-option {
		display: flex;
		justify-content: center;
		align-items: center;
		cursor: pointer;
		transition: transform 0.2s;
	}
	
	.avatar-option:active {
		transform: scale(0.95);
	}
	
	.avatar-icon {
		width: 56px;
		height: 56px;
		border-radius: 12px;
		display: flex;
		justify-content: center;
		align-items: center;
		transition: all 0.3s;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
	}
	
	.avatar-option.selected .avatar-icon {
		box-shadow: 0 0 0 3px #4f84ff;
		transform: scale(1.1);
	}
</style>
