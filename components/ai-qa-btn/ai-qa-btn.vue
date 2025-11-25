<template>
	<view>
		<view class="ai-qa-btn-wrapper" @click="openPanel">
			<view class="ai-qa-btn">
				<up-icon class="ai-qa-btn-icon" name="kefu-ermai" color="#ffffff" size="18"></up-icon>
				<text class="ai-qa-btn-text">AI问答</text>
			</view>
		</view>
		<view v-if="showPanel" class="ai-qa-mask" @click="closePanel">
			<view class="ai-qa-panel" @click.stop>
				<view class="ai-qa-panel-header">
					<text class="ai-qa-panel-title">AI答</text>
					<up-icon name="arrow-down" size="20" color="#909399" @click="closePanel"></up-icon>
				</view>
				<scroll-view scroll-y class="ai-qa-panel-body">
					<view class="ai-qa-welcome">
						<view class="ai-qa-avatar-wrap">
							<view class="ai-qa-avatar-circle">
								<up-icon name="kefu-ermai" size="40" color="#4f84ff"></up-icon>
							</view>
						</view>
						<text class="ai-qa-welcome-title">欢迎👏来到听脑AI助手</text>
						<text class="ai-qa-welcome-desc">
							我是你的会议AI搭档，可以帮你梳理内容、提炼要点和待办事项，有问题就交给我吧！
						</text>
					</view>
				</scroll-view>
				<view class="ai-qa-panel-footer">
					<scroll-view scroll-x class="ai-qa-quick-actions" show-scrollbar="false">
						<view class="ai-qa-chip" @click="handleQuickAction('summary')">总结全文</view>
						<view class="ai-qa-chip" @click="handleQuickAction('todo')">待办事项</view>
						<view class="ai-qa-chip" @click="handleQuickAction('outline')">全文摘要</view>
					</scroll-view>
					<view class="ai-qa-input-row">
						<input
							class="ai-qa-input"
							v-model="inputValue"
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
import { ref, onUnmounted } from 'vue';
import { sendChatProcess } from '../../api/ai'
import envConfig from '@/env.js'

const emit = defineEmits(['click', 'send', 'quickAction', 'message'])

const showPanel = ref(false)
const inputValue = ref('')
const socketConnected = ref(false)
const websocketUrl = envConfig.websocket
let socketTask = null

const connectWebsocket = () => {
	if (!websocketUrl) return
	if (socketConnected.value || socketTask) return
	socketTask = uni.connectSocket({
		url: websocketUrl
	})
	if (!socketTask) return
	socketTask.onOpen(() => {
		socketConnected.value = true
	})
	socketTask.onError(() => {
		socketConnected.value = false
		socketTask = null
	})
	socketTask.onClose(() => {
		socketConnected.value = false
		socketTask = null
	})
	socketTask.onMessage((res) => {
		emit('message', res.data)
	})
}

const closeWebsocket = () => {
	if (socketTask) {
		try {
			socketTask.close()
		} catch (e) {}
		socketTask = null
	}
	socketConnected.value = false
}

const openPanel = () => {
	connectWebsocket()
	showPanel.value = true
	emit('click')
}

const closePanel = () => {
	showPanel.value = false
}

const handleSend = () => {
	const value = inputValue.value.trim()
	if (!value) return
	emit('send', value)
	inputValue.value = ''
}

const handleQuickAction = (type) => {
	emit('quickAction', type)
	if (!showPanel.value) {
		showPanel.value = true
	}
}

onUnmounted(() => {
	closeWebsocket()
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
	max-height: 80vh;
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
