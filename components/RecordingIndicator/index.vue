<template>
	<view class="recording-indicator_plan2" v-if="visible" @click="gotoRecordingPage">
		<view class="audio">
			<view class="wave" :style="{animationPlayState:isPaused?'paused':'running'}"></view>
			<view class="wave" :style="{animationPlayState:isPaused?'paused':'running'}"></view>
			<view class="wave" :style="{animationPlayState:isPaused?'paused':'running'}"></view>
			<view class="wave" :style="{animationPlayState:isPaused?'paused':'running'}"></view>
			<view class="wave" :style="{animationPlayState:isPaused?'paused':'running'}"></view>
		</view>
		<view class="textWave" v-if="!isPaused">{{recordingDuration}}</view>
		<view class="textWave" v-else>已暂停</view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted,
		watch,
		nextTick
	} from 'vue';
	import {
		useRouter
	} from 'vue-router';
	// 假设你使用 Pinia 或其他方式管理全局录音状态，这里简单使用定时检测
	import {
		useRecordingStore
	} from '@/store/useRecordingStore.js';
	import {
		getRecpowert
	} from '@/utils/globalRecorder';
	const router = useRouter();
	const recordingStore = useRecordingStore();
	const visible = ref(false);
	const isPaused = ref(false)
	const recpowert = ref(null)
	const recordingDuration = ref(0); // 新增：记录时长的响应式变量

	// 轮询检测全局录音状态
	onMounted(() => {
		// console.log('好奇高啊大撒旦发射点:',recordingStore.isRecording);
		visible.value = recordingStore.isRecording;
		isPaused.value = recordingStore.isPaused;
		recordingDuration.value = formatTime(recordingStore.duration)
		recpowert.value = getRecpowert();
	});

	// 路由监听器：页面切换时录音状态不改变
	watch(
		[
			() => recordingStore.isPaused,
			() => recordingStore.duration
		],
		async ([newIsPaused, newDuration]) => {
			await nextTick(); // 处理异步更新
			isPaused.value = newIsPaused;
			recordingDuration.value = formatTime(newDuration)
			await nextTick(); // 确保 DOM 更新
		}, {
			immediate: true
		} // 立即执行一次回调函数
	);

	const gotoRecordingPage = () => {
		// 跳转到录音页面（录音页面需要显示完整录音界面）
		uni.redirectTo({
			url: '/pages/index/index'
		})
	};

	const formatTime = (ms, showSS) => {
		var ss = ms % 1000;
		ms = (ms - ss) / 1000;
		var s = ms % 60;
		ms = (ms - s) / 60;
		var m = ms % 60;
		ms = (ms - m) / 60;
		var h = ms,
			v = "";
		if (h > 0) v += (h < 10 ? "0" : "") + h + ":";
		v += (m < 10 ? "0" : "") + m + ":";
		v += (s < 10 ? "0" : "") + s;
		if (showSS) v += "." + ("00" + ss).substr(-3);
		return v;
	}
</script>

<style scoped>
	.recording-indicator_plan2 {
		position: fixed;
		bottom: 90px;
		right: 20px;
		background-color: #f5f6ff;
		/* background-color: rgba(0, 122, 255, 0.9); */
		color: white;
		padding: 10px 15px;
		border-radius: 20px;
		z-index: 10000;
		font-size: 16px;
		opacity: 0.8;
		text-align: center;
		/* 设置透明度为 80% */
	}

	.textWave {
		color: #007aff;
	}

	.audio {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		width: 60px;
		height: 40px;
	}

	.wave {
		/* height: 40px; */
		display: block;
		width: 5px;
		height: 4px;
		border-radius: 8px;
		background: #007aff;
		animation: audio-wave 2s ease-in-out infinite;
	}

	.wave:nth-child(1) {
		animation-delay: 0.1s;
	}

	.wave:nth-child(2) {
		animation-delay: 0.2s;
	}

	.wave:nth-child(3) {
		animation-delay: 0.3s;
	}

	.wave:nth-child(4) {
		animation-delay: 0.4s;
	}

	.wave:nth-child(5) {
		animation-delay: 0.5s;
	}

	@keyframes audio-wave {
		0% {
			height: 4px;
			transform: translateY(0px);
			/* background: #ff8e3a; */
			background: #007aff;
		}

		25% {
			height: 4px;
			transform: translateY(0px);
			/* background: #9c73f8; */
			background: #007aff;
		}

		50% {
			height: 20px;
			transform: translateY(-5px) scaleY(1.5);
			/* background: #ed509e; */
			background: #007aff;
		}

		75% {
			height: 4px;
			transform: translateY(0px);
			/* background: #9c73f8; */
			background: #007aff;
		}

		100% {
			height: 4px;
			transform: translateY(0px);
			/* background: #0fccce; */
			background: #007aff;
		}
	}
</style>