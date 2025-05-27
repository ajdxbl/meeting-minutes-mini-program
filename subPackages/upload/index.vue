<template>
	<view class="" style="padding: 50px 40px;">
		<view class="upBox" @click="uploadFile" :style="{pointerEvents:isUpIng?'none':''}">
			<uni-icons custom-prefix="iconfont" type="icon-yinpinwenjian" size="30" color="#5c98fb"></uni-icons>
			<view class="upBox-text">
				添加音视频
			</view>
		</view>
		<view class="file-explain">
			<view class="">
				·音频支持
			</view>
			<view class="">
				.mp3、.wav
			</view>
			<view class="">
				·视频支持
			</view>
			<view class="">
				.mp4
			</view>
		</view>
		<view class="upBox-bottom" :style="{pointerEvents:isUpIng?'none':''}">
			<button class="upBox-btn" @click="uploadFile">点击上传</button>
		</view>
		<up-toast ref="uToastRef"></up-toast>
		<view>
			<!-- 提示信息弹窗 -->
			<uni-popup ref="message" type="message">
				<uni-popup-message type="warn" :message="messageText" :duration="2000"
					:style="{ marginTop: 10 + 'px' }"></uni-popup-message>
			</uni-popup>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		onMounted,
		onUnmounted,
		watch,
		nextTick
	} from 'vue';
	import {
		onShow,
		onReady,
		onHide
	} from '@dcloudio/uni-app'
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		delOss
	} from '@/api/my.js'
	import env from '@/env'


	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const uToastRef = ref(null)
	const isUpIng = ref(false)
	const message = ref(null)
	const messageText = ref('正在上传中，请稍后上传文件')

	const uploadFile = () => {
		uni.showActionSheet({
			itemList: ['录音', '文件'],
			success: function(res) {
				if (res.tapIndex === 0) {
					getRec()
				} else if (res.tapIndex === 1) {
					chooseVedio()
				}
			}
		})
	}

	const getRec = () => {
		wx.chooseMessageFile({
			count: 1, //限制选择的文件数量
			type: 'all', //非图片和视频的文件,不选默认为all
			success(res) {
				const tempFilePaths = res.tempFiles
				// 获取文件路径
				const filePath = tempFilePaths[0].path;
				const fileName = tempFilePaths[0].name
				// 获取文件扩展名
				const fileExtension = filePath.split('.').pop().toLowerCase();
				// 判断是否为 .wav 文件
				if (['wav', 'mp3', 'mp4'].indexOf(fileExtension) > -1) {
					uni.showLoading({
						title: "上传录音文件中"
					});
					isUpIng.value = true
					upLoadVedioFile(filePath, fileName);
				} else {
					wx.showToast({
						title: '请选择 .wav/.mp3/.mp4 格式的文件',
						icon: 'none',
						duration: 2000
					});
					isUpIng.value = false
				}
			}
		})
	}

	const chooseVedio = () => {
		uni.chooseVideo({
			count: 1,
			sourceType: ['album'],
			extension: ['mp4'],
			success: (res) => {
				uni.showLoading({
					title: "上传录音文件中"
				});
				// 获取文件路径
				const filePath = res.tempFilePath;
				let fileName;

				// 方法1：从路径提取
				fileName = filePath.split('/').pop();

				// 方法2：如果没有扩展名，添加.mp4
				if (!fileName.includes('.')) {
					fileName += '.mp4';
				}
				isUpIng.value = true
				console.log('来这比那哈');
				upLoadVedioFile(filePath, fileName)
			},
			fail: (err) => {
				console.error('录音选择失败:', err)
				uni.showToast({
					title: '选择失败',
					icon: 'none'
				})
				isUpIng.value = false
			}
		})
	}

	const upLoadVedioFile = (val, name) => {
		console.log('来这边了啊：',name,'尼恩？',env.baseURL + '/business/meeting/getSimple');
		// 执行上传
		uni.uploadFile({
			url: env.baseURL + '/business/meeting/getSimple',
			// url: 'http://192.168.110.111:8003/business/meeting/getSimple',
			filePath: val,
			name: 'file', // 对应后端接收参数名
			formData: {
				sessionKey: userStore.userId,
				topic: 'soundWebSocket',
				fileName: name
			},
			header: {
				'Content-Type': 'multipart/form-data',
				'Authorization': 'Bearer ' + userStore.userInfo.token,
				'clientid': env.VITE_APP_CLIENT_ID,
			},
			success: (res) => {
				console.log(11111111);
				uni.hideLoading()
				uToastRef.value.show({
					type: 'success',
					message: '上传成功',
					title: '上传成功'
				});
				uni.setStorageSync('needRefreshList', true);
				uni.setStorageSync('needRefreshHome', true);
				uni.switchTab({
					url: '/pages/home/index'
				});
				isUpIng.value = false
			},
			fail: (err) => {
				console.log(2222222222);
				uni.showToast({
					title: '上传失败，请重试',
					icon: 'none'
				});
				isUpIng.value = false
			}
		});
	}

	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
	})

	onShow(() => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
	})
</script>

<style>
	.upBox {
		border: 1px dotted #b6caec;
		border-radius: 15px;
		background-color: #ffffff;
		width: 100%;
		height: 20vh;
		align-items: center;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.upBox-text {
		color: #007aff;
		margin-top: 15px;
	}

	.file-explain {
		margin-top: 20px;
		color: #909399;
		line-height: 1.5;
	}

	.upBox-bottom {
		margin-top: 80px;
	}

	.upBox-btn {
		background-color: #007aff;
		color: #ffffff;
		border-radius: 20px;
		font-size: 20px;
	}
</style>