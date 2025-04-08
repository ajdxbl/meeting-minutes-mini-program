<template>
	<view class="recording-indicator" v-if="visible" @click="gotoRecordingPage">
		<text>录音中...</text>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted,
		watch
	} from 'vue';
	import {
		useRouter
	} from 'vue-router';
	// 假设你使用 Pinia 或其他方式管理全局录音状态，这里简单使用定时检测
	import {
		useRecordingStore
	} from '@/store/useRecordingStore.js';

	const router = useRouter();
	const recordingStore = useRecordingStore();
	const visible = ref(false);

	// 轮询检测全局录音状态
	onMounted(() => {
		// console.log('好奇高啊大撒旦发射点:',recordingStore.isRecording);
		visible.value = recordingStore.isRecording;
	});

	// 路由监听器：页面切换时录音状态不改变
	// watch(
	//   () => recordingStore.isRecording,
	//   (newVal) => {
	// 	  console.log('有病啊发射点反对:',recordingStore.isRecording);
	//     visible.value = newVal;
	//   }
	// );

	const gotoRecordingPage = () => {
		// 跳转到录音页面（录音页面需要显示完整录音界面）
		uni.navigateTo({
			url: '/pages/index/index'
		})
	};
</script>

<style scoped>
	.recording-indicator {
		position: fixed;
		bottom: 20px;
		right: 20px;
		background-color: rgba(0, 122, 255, 0.9);
		color: white;
		padding: 10px 15px;
		border-radius: 20px;
		z-index: 10000;
		font-size: 16px;
	}
</style>