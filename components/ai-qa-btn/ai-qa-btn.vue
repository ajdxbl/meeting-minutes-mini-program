<template>
	<view>
		<view class="ai-qa-btn-wrapper" @click="openPanel">
			<view class="ai-qa-btn">
				<up-icon class="ai-qa-btn-icon" name="kefu-ermai" color="#ffffff" size="18"></up-icon>
				<text class="ai-qa-btn-text">会议助手</text>
			</view>
		</view>
		<view v-if="showPanel" class="ai-qa-mask" @click="closePanel">
			<view class="ai-qa-panel" @click.stop>
				<view class="ai-qa-panel-header">
					<up-icon name="arrow-down" size="20" color="#909399" @click="closePanel"></up-icon>
				</view>
				<scroll-view scroll-y class="ai-qa-panel-body">
					<view class="ai-qa-welcome" v-if="!chatList.length">
						<view class="ai-qa-avatar-wrap">
							<view class="ai-qa-avatar-circle">
								<up-icon name="kefu-ermai" size="40" color="#fff"></up-icon>
							</view>
						</view>
						<text class="ai-qa-welcome-title">欢迎👏来到听悟会议助手</text>
						<text class="ai-qa-welcome-desc">
							<!-- 我是你的会议AI搭档，可以帮你梳理内容、提炼要点和待办事项，有问题就交给我吧！ -->
							您需要我做些什么？例如可以说：帮我整理待办事项。
						</text>
					</view>
					<view class="ai-qa-chat-area">
						<view
							v-for="(item, index) in chatList"
							:key="index"
							:class="['ai-qa-chat-item', isQuestion(item) ? 'ai-qa-chat-item--right' : 'ai-qa-chat-item--left']"
						>
							<view v-if="!isQuestion(item)" class="ai-qa-chat-avatar">
								<view class="ai-qa-chat-avatar-circle">
									<up-icon name="kefu-ermai" size="20" color="#ffffff"></up-icon>
								</view>
							</view>
							<view class="ai-qa-chat-bubble">
								<text class="ai-qa-chat-text">{{ item.content }}</text>
							</view>
						</view>
						<view v-if="isReplyLoading" class="ai-qa-chat-item ai-qa-chat-item--left">
							<view class="ai-qa-chat-avatar">
								<view class="ai-qa-chat-avatar-circle">
									<up-icon name="kefu-ermai" size="20" color="#ffffff"></up-icon>
								</view>
							</view>
							<view class="ai-qa-chat-bubble ai-qa-chat-bubble--loading">
								<text class="ai-qa-chat-text">正在为你生成回答...</text>
							</view>
						</view>
					</view>
				</scroll-view>
				<view class="ai-qa-panel-footer">
					<view class="ai-qa-input-row">
						<input
							class="ai-qa-input"
							v-model="message"
							type="text"
							placeholder="请输入提问内容"
							confirm-type="send"
							@confirm="handleSend"
						/>
						<view class="ai-qa-send-btn" @click="handleSend">
							<text class="ai-qa-send-text">发送</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';
import { sendChatProcess, conversationChatList } from '../../api/ai'
import { useWebSocket } from '@/utils/useWebSocket'
import env from '@/env'
const emit = defineEmits(['click', 'send', 'quickAction'])

const props = defineProps({
	taskId: {
		type: [String, Number],
		default: ''
	}
})

const showPanel = ref(false)
const message = ref('')
const isReplyLoading = ref(false)
const { messages, isConnected, connect, sendMessage, close, onMessage } = useWebSocket(env.websocket)
const chatList = ref([])
const currentAnswerIndex = ref(-1)

const isQuestion = (item) => {
	const t = item && item.messageType
	return t == 'user'
}

const appendAnswerContent = (chunk) => {
	if (!chunk) return
	let index = currentAnswerIndex.value
	if (index < 0 || index >= chatList.value.length || isQuestion(chatList.value[index])) {
		chatList.value.push({
			messageType: 2,
			content: ''
		})
		index = chatList.value.length - 1
		currentAnswerIndex.value = index
	}
	const target = chatList.value[index]
	target.content = (target.content || '') + chunk
}

const openPanel = async () => {
	showPanel.value = true
	emit('click')
	try {
		const res = await conversationChatList({ conversationId: props.taskId })
		if (res && res.data && res.data.code == 200) {
			chatList.value = Array.isArray(res.data.rows) ? res.data.rows : []
		}
	} catch (e) {
		console.error('load conversationChatList error', e)
	}
	if (!isConnected.value) {
		try {
			await connect()
		} catch (e) {
			console.error('WebSocket connect error', e)
		}
	}
}

const closePanel = () => {
	showPanel.value = false
}

const handleSend = async () => {
	const value = message.value.trim()
	if (!value) return
	if (!props.taskId) {
		uni.showToast({
			title: '任务ID缺失',
			icon: 'none'
		})
		return
	}
	// 清空上一次回复并显示加载状态
	isReplyLoading.value = true
	currentAnswerIndex.value = -1
	// 先追加一条用户问题，再预创建一条空回答气泡
	chatList.value.push({
		messageType: 'user',
		content: value
	})
	currentAnswerIndex.value = chatList.value.length - 1
	// 确保已建立 WebSocket 连接
	if (!isConnected.value) {
		try {
			await connect()
		} catch (e) {
			console.error('WebSocket connect error', e)
			isReplyLoading.value = false
			return
		}
	}
	try {
		await sendChatProcess({
			taskId: props.taskId,
			message: value
		})
		emit('send', value)
	} catch (e) {
		console.error('sendChatProcess error', e)
		isReplyLoading.value = false
	}
	message.value = ''
}

const handleQuickAction = (type) => {
	emit('quickAction', type)
	if (!showPanel.value) {
		showPanel.value = true
	}
}

onMessage((data) => {
	try {
		if (typeof data === 'string') {
			try {
				const parsed = JSON.parse(data)
				if (parsed && typeof parsed === 'object' && parsed.content !== undefined) {
					const content = parsed.content || ''
					if (!content) return
					if (content === '[DONE]' || content.includes('[DONE]')) {
						isReplyLoading.value = false
						currentAnswerIndex.value = -1
						return
					}
					appendAnswerContent(content)
					isReplyLoading.value = false
					return
				}
			} catch (e) {
				if (data === '[DONE]' || data.includes('[DONE]')) {
					isReplyLoading.value = false
					currentAnswerIndex.value = -1
					return
				}
				appendAnswerContent(data)
				isReplyLoading.value = false
				return
			}
		} else if (data && typeof data === 'object') {
			const content = data.content || data.text || data.msg || data.message || ''
			if (!content) return
			if (content === '[DONE]' || content.includes('[DONE]')) {
				isReplyLoading.value = false
				currentAnswerIndex.value = -1
				return
			}
			appendAnswerContent(content)
			isReplyLoading.value = false
			return
		}
	} catch (error) {
		console.error('处理WebSocket消息出错:', error)
	}
})
</script>

<style scoped>
.ai-qa-btn-wrapper {
	position: fixed;
	left: 16px;
	right: 16px;
	bottom: 24px;
	z-index: 50;
}

.ai-qa-btn {
	height: 44px;
	border-radius: 22px;
	background: linear-gradient(135deg, #4f84ff, #2f5bff);
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	box-shadow: 0 6px 16px rgba(79, 132, 255, 0.45);
}

.ai-qa-btn-icon {
	margin-right: 6px;
}

.ai-qa-btn-text {
	color: #ffffff;
	font-size: 16px;
	font-weight: 500;
}

.ai-qa-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.4);
	z-index: 99;
	display: flex;
	align-items: flex-end;
}

.ai-qa-panel {
	width: 100%;
	height: 90vh;
	background-color: #f6f7fb;
	border-radius: 16px 16px 0 0;
	display: flex;
	flex-direction: column;
}

.ai-qa-panel-header {
	height: 48px;
	padding: 0 16px;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	border-bottom: 1px solid #e5e7f0;
}

.ai-qa-panel-title {
	font-size: 16px;
	font-weight: 500;
	color: #303133;
}

.ai-qa-panel-body {
	flex: 1;
	padding: 24px 16px 12px 16px;
  box-sizing: border-box;
  max-height: 75vh;
}

.ai-qa-welcome {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.ai-qa-avatar-wrap {
	margin-bottom: 16px;
	display: flex;
	justify-content: center;
}

.ai-qa-avatar-circle {
	width: 88px;
	height: 88px;
	border-radius: 44px;
	background: linear-gradient(135deg, #4f84ff, #2f5bff);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8px 18px rgba(79, 132, 255, 0.5);
}

.ai-qa-welcome-title {
	font-size: 16px;
	color: #303133;
	margin-bottom: 8px;
	text-align: center;
}

.ai-qa-welcome-desc {
	font-size: 14px;
	color: #606266;
	line-height: 1.6;
	text-align: center;
}

.ai-qa-chat-area {
	margin-top: 24px;
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.ai-qa-chat-item {
	display: flex;
	flex-direction: row;
	margin-bottom: 4px;
}

.ai-qa-chat-item--left {
	justify-content: flex-start;
}

.ai-qa-chat-item--right {
	justify-content: flex-end;
}

.ai-qa-chat-avatar {
	margin-right: 8px;
}

.ai-qa-chat-avatar-circle {
	width: 32px;
	height: 32px;
	border-radius: 16px;
	background: linear-gradient(135deg, #4f84ff, #2f5bff);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4px 10px rgba(79, 132, 255, 0.5);
}

.ai-qa-chat-bubble {
	max-width: 78%;
	padding: 8px 12px;
	border-radius: 16px;
	background-color: #ffffff;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.ai-qa-chat-bubble--loading {
	background-color: #f5f7fb;
}

.ai-qa-chat-item--right .ai-qa-chat-bubble {
	background-color: #4f84ff;
}

.ai-qa-chat-item--right .ai-qa-chat-text {
	color: #ffffff;
}

.ai-qa-chat-text {
	font-size: 14px;
	color: #303133;
	line-height: 1.7;
	white-space: pre-wrap;
}

.ai-qa-loading-text {
	font-size: 12px;
	color: #909399;
}

.ai-qa-panel-footer {
	padding: 8px 12px 16px 12px;
	background-color: #ffffff;
	box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);
}

.ai-qa-quick-actions {
	white-space: nowrap;
	padding: 4px 4px 8px 4px;
}

.ai-qa-chip {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	padding: 4px 10px;
	margin-right: 8px;
	border-radius: 14px;
	background-color: #f1f3ff;
	border: 1px solid #d9e1ff;
	font-size: 12px;
	color: #4f84ff;
}

.ai-qa-input-row {
	margin-top: 4px;
	display: flex;
	flex-direction: row;
	align-items: center;
	background-color: #f5f7fb;
	border-radius: 22px;
	padding: 6px 6px 6px 14px;
}

.ai-qa-input {
	flex: 1;
	font-size: 14px;
	color: #303133;
}

.ai-qa-send-btn {
	margin-left: 6px;
	padding: 6px 14px;
	border-radius: 18px;
	background-color: #4f84ff;
}

.ai-qa-send-text {
	font-size: 14px;
	color: #ffffff;
}
</style>
