<template>
	<view class="" style="padding: 50px 40px;">
		<!-- 语言类型选择 -->
		<view class="language-selector">
			<view class="language-label">语言类型</view>
			<view class="language-options">
				<view 
					class="language-option" 
					:class="{active: languageType === 'mandarin'}"
					@click="selectLanguage('mandarin')"
				>
					<view class="option-radio">
						<view class="option-radio-inner" v-if="languageType === 'mandarin'"></view>
					</view>
					<text>普通话</text>
				</view>
				<view 
					class="language-option" 
					:class="{active: languageType === 'dialect'}"
					@click="selectLanguage('dialect')"
				>
					<view class="option-radio">
						<view class="option-radio-inner" v-if="languageType === 'dialect'"></view>
					</view>
					<text>方言</text>
				</view>
			</view>
		</view>
		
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
		<view v-if="isUpIng" class="uploading-tip">
			<view class="uploading-title">正在上传，请勿离开当前界面</view>
			<progress :percent="uploadProgress" active active-mode="forwards" stroke-width="6" />
			<view class="uploading-sub">{{ uploadProgress }}%</view>
		</view>
		<up-toast ref="uToastRef"></up-toast>
		<view>
			<!-- 提示信息弹窗 -->
			<uni-popup ref="message" type="message">
				<uni-popup-message type="warn" :message="messageText" :duration="2000"
					:style="{ marginTop: 10 + 'px' }"></uni-popup-message>
			</uni-popup>
		</view>
		<uni-popup ref="uploadLimitDialog" type="dialog">
			<view class="upload-limit-dialog">
				<view class="upload-limit-title">上传次数已达上限</view>
				<view class="upload-limit-content">
					{{ uploadLimitDialogContent || '邀请新用户即可增加上传次数，或等到明天再试。' }}
				</view>
				<view class="upload-limit-actions">
					<button class="upload-limit-btn ghost" @click="closeUploadLimitDialog">我知道了</button>
					<button class="upload-limit-btn primary" open-type="share" @click="closeUploadLimitDialog">分享邀请链接</button>
				</view>
			</view>
		</uni-popup>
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
		onHide,
		onLoad,
		onShareAppMessage
	} from '@dcloudio/uni-app'
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		delOss
	} from '@/api/my.js'
	import {
		checkDailyUploadLimit
	} from '@/api/index.js'
	import env from '@/env'
	import { getCurrentTeamId } from '@/utils/team.js'

	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const uToastRef = ref(null)
	const isUpIng = ref(false)
	const message = ref(null)
	const messageText = ref('正在上传中，请稍后上传文件')
	const languageType = ref('mandarin') // 默认选择普通话
	const uploadLimitDialog = ref(null)
	const uploadLimitDialogContent = ref('')
	const uploadProgress = ref(0)
	const currentUploader = ref(null)
	const currentUploadInitData = ref(null)
	const isAborting = ref(false)
	const MAX_UPLOAD_SIZE = 150 * 1024 * 1024
	const MAX_UPLOAD_SIZE_MB = Math.round(MAX_UPLOAD_SIZE / 1024 / 1024)

	const closeUploadLimitDialog = () => {
		uploadLimitDialog.value && uploadLimitDialog.value.close()
	}
	
	const selectLanguage = (type) => {
		if (!isUpIng.value) {
			languageType.value = type
		}
	}

	onShareAppMessage(() => {
		return {
			title: '邀请你注册 会议听悟',
			path: `/pages/invite/index?from=upload&inviterUserId=${encodeURIComponent(userStore.userId || '')}`,
      imageUrl: '/static/image/invite.jpg'
		}
	})

	const uploadFile = async () => {
		// 检查每日上传次数限制
		const canUpload = await checkUploadLimit()
		if (!canUpload) {
			return
		}
		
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
	
	// 检查上传次数限制
	const checkUploadLimit = async () => {
		try {
			const res = await checkDailyUploadLimit()
			if (res.data.code === 200) {
				const data = res.data.data
				if (data.canUpload === false) {
					uploadLimitDialogContent.value = data.message || `您今日已上传${data.todayCount}次，已达到每日上传次数上限（${data.dailyLimit}次）。您可以通过邀请新用户来增加上传次数，或等到明天再试。`
					uploadLimitDialog.value && uploadLimitDialog.value.open()
					return false
				}
				return true
			} else {
				// API返回错误，允许上传（降级处理）
				console.error('检查上传次数失败:', res.data.msg)
				return true
			}
		} catch (error) {
			// 网络错误，允许上传（降级处理）
			console.error('检查上传次数异常:', error)
			return true
		}
	}
	
	const getRec = () => {
		const allowedExt = new Set(['wav', 'mp3', 'mp4'])
		wx.chooseMessageFile({
			count: 1, //限制选择的文件数量
			type: 'all', //非图片和视频的文件,不选默认为all
			success(res) {
				const file = res && res.tempFiles && res.tempFiles[0] ? res.tempFiles[0] : null
				const filePath = file && file.path ? file.path : ''
				const fileName = file && file.name ? file.name : ''
				const fileSize = file && typeof file.size === 'number' ? file.size : -1
				if (fileSize > MAX_UPLOAD_SIZE) {
					wx.showToast({
						title: `文件大小不能超过${MAX_UPLOAD_SIZE_MB}MB`,
						icon: 'none',
						duration: 3000
					});
					isUpIng.value = false
					return
				}
				const fileExtension = (filePath.split('.').pop() || '').toLowerCase()
				if (!allowedExt.has(fileExtension)) {
					wx.showToast({
						title: '请选择 .wav/.mp3/.mp4 格式的文件',
						icon: 'none',
						duration: 2000
					});
					isUpIng.value = false
					return
				}
				isUpIng.value = true
				upLoadVedioFile(filePath, fileName);
				if (fileExtension === 'mp4') {
					uni.showModal({
						title: '温馨提示',
						content: '当前选择为 MP4 视频文件，体积较大，上传较慢。建议优先上传 MP3 音频文件。',
						showCancel: false
					});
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
				const filePath = res && res.tempFilePath ? res.tempFilePath : ''
				if (!filePath) {
					isUpIng.value = false
					return
				}
				if (res && typeof res.size === 'number' && res.size > MAX_UPLOAD_SIZE) {
					uni.showToast({
						title: `文件大小不能超过${MAX_UPLOAD_SIZE_MB}MB`,
						icon: 'none',
						duration: 3000
					});
					isUpIng.value = false
					return
				}
				const lastSlash = filePath.lastIndexOf('/')
				let fileName = lastSlash >= 0 ? filePath.slice(lastSlash + 1) : filePath
				const lowerName = (fileName || '').toLowerCase()
				if (!lowerName.endsWith('.mp4')) {
					fileName = fileName ? `${fileName}.mp4` : 'video.mp4'
				}
				uni.showModal({
					title: '温馨提示',
					content: '当前选择为 MP4 视频文件，体积较大，上传较慢。建议优先上传 MP3 音频文件。',
					showCancel: false
				});
				isUpIng.value = true
				upLoadVedioFile(filePath, fileName)
			},
			fail: (err) => {
        console.log(err)
				uni.showToast({
					title: '选择失败',
					icon: 'none'
				})
				isUpIng.value = false
			}
		})
	}

	// Minio分片上传类
	class MinioMultipartUploader {
		constructor(config = {}) {
			this.baseURL = config.baseURL || '';
			this.partSize = config.partSize || 10 * 1024 * 1024;
			this.concurrency = config.concurrency || 5;
			this.onProgress = config.onProgress || (() => {});
			this.onError = config.onError || console.error;
			this.token = config.token || '';
			this.clientId = config.clientId || '';
			this.initData = null;
			this.cancelled = false;
			this.activeRequestTasks = new Set();
		}

		async calculateOptimalSettings(fileSize) {
			const networkSpeed = 300; // 假设300Mbps
			const desiredPartSize = 10 * 1024 * 1024;
			const minParts = 6;
			const maxParts = 18;
			const calculated = Math.ceil(fileSize / desiredPartSize);
			const targetParts = Math.max(minParts, Math.min(calculated, maxParts));
			return { targetParts, networkSpeed };
		}

		async uploadFile(file) {
			const initData = await this.initiateMultipartUpload(file);
			this.initData = initData;
			await this.yieldToUI();
			const parts = await this.uploadAllParts(file, initData);
			await this.completeMultipartUpload(initData, parts);
			return { success: true, taskId: initData.taskId };
		}

		getInitData() {
			return this.initData;
		}

		cancel() {
			this.cancelled = true;
			for (const task of this.activeRequestTasks) {
				try {
					task && typeof task.abort === 'function' && task.abort();
				} catch (e) {}
			}
			this.activeRequestTasks.clear();
		}

		async abortMultipartUpload() {
			if (!this.initData) return;
			const { taskId, uploadId, objectKey } = this.initData;
			const response = await new Promise((resolve, reject) => {
				uni.request({
					url: `${this.baseURL}/business/meeting/abortMultipartUpload`,
					method: 'POST',
					header: {
						'Authorization': 'Bearer ' + this.token,
						'clientid': this.clientId
					},
					data: { taskId, uploadId, objectKey },
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});
			const result = response.data;
			if (result && result.code && result.code !== 200) {
				throw new Error(result.msg || '取消上传失败');
			}
		}

		async initiateMultipartUpload(file) {
			const requestStartTime = Date.now();
			const settings = await this.calculateOptimalSettings(file.size);
			
			const fileName = file && file.name ? file.name : '';
			const fileSize = file && typeof file.size === 'number' ? file.size : '';
			const targetParts = settings && settings.targetParts ? settings.targetParts : '';
			const url = `${this.baseURL}/business/meeting/initiateMultipartUpload` +
				`?fileName=${encodeURIComponent(fileName)}` +
				`&fileSize=${encodeURIComponent(fileSize)}` +
				`&targetParts=${encodeURIComponent(targetParts)}` +
				`&teamId=${getCurrentTeamId()?getCurrentTeamId():''}`;

			const response = await new Promise((resolve, reject) => {
				uni.request({
					url,
					method: 'POST',
					header: {
						'Authorization': 'Bearer ' + this.token,
						'clientid': this.clientId
					},
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});
			const initRequestMs = Date.now() - requestStartTime;

			const result = response.data;
			if (result.code !== 200) {
				throw new Error(result.msg || '初始化失败');
			}

			const data = result.data;
			this.partSize = data.partSize;
			this.totalParts = data.totalParts;
			this.concurrency = Math.max(1, Math.min(this.concurrency, data.totalParts, 6));

			if (this.onAnalysis) {
				this.onAnalysis({
					initRequestMs,
					networkSpeed: settings.networkSpeed,
					targetParts: settings.targetParts,
					partSize: data.partSize,
					estimatedParts: data.totalParts,
					concurrency: this.concurrency
				});
			}

			return data;
		}

		async uploadAllParts(file, initData) {
			const { partUrls, totalParts } = initData;
			const parts = new Array(totalParts);
			let uploadedSize = 0;
			const startTime = Date.now();
			const fd = await this.openFile(file.path);

			try {
				if (this.cancelled) throw new Error('UPLOAD_CANCELLED');
				for (let i = 0; i < totalParts; i += this.concurrency) {
					if (this.cancelled) throw new Error('UPLOAD_CANCELLED');
					const batch = [];
					
					for (let j = 0; j < this.concurrency && i + j < totalParts; j++) {
						if (this.cancelled) throw new Error('UPLOAD_CANCELLED');
						const index = i + j;
						const partNumber = index + 1;
						const start = index * this.partSize;
						const end = Math.min(start + this.partSize, file.size);
						const length = end - start;

						batch.push(
							this.readChunk(fd, start, length)
								.then(chunk =>
									this.uploadPart(chunk, partUrls[index].uploadUrl, partNumber)
										.then(etag => {
											parts[index] = `${partNumber}:${etag}`;
											uploadedSize += chunk.byteLength;
											const progress = Math.round((uploadedSize / file.size) * 100);
											const elapsed = (Date.now() - startTime) / 1000;
											const speed = uploadedSize / elapsed / 1024 / 1024;
											this.onProgress(progress, partNumber, totalParts, speed, uploadedSize);
										})
								)
						);
					}
					
					await Promise.all(batch);
					if (this.cancelled) throw new Error('UPLOAD_CANCELLED');
					await this.yieldToUI();
				}
			} finally {
				await this.closeFile(fd);
			}

			return parts;
		}

		async readFile(filePath) {
			return new Promise((resolve, reject) => {
				const fs = uni.getFileSystemManager();
				fs.readFile({
					filePath: filePath,
					success: (res) => {
						resolve(res.data);
					},
					fail: (err) => {
						reject(new Error('读取文件失败: ' + err.errMsg));
					}
				});
			});
		}

		async openFile(filePath) {
			return new Promise((resolve, reject) => {
				const fs = uni.getFileSystemManager();
				fs.open({
					filePath,
					flag: 'r',
					success: (res) => resolve(res.fd),
					fail: (err) => reject(new Error('打开文件失败: ' + err.errMsg))
				});
			});
		}

		async readChunk(fd, position, length) {
			return new Promise((resolve, reject) => {
				const fs = uni.getFileSystemManager();
				const buffer = new ArrayBuffer(length);
				fs.read({
					fd,
					arrayBuffer: buffer,
					offset: 0,
					length,
					position,
					success: (res) => {
						const ab = res.arrayBuffer || buffer;
						if (typeof res.bytesRead === 'number') {
							resolve(ab.slice(0, res.bytesRead));
							return;
						}
						resolve(ab);
					},
					fail: (err) => reject(new Error('读取分片失败: ' + err.errMsg))
				});
			});
		}

		async closeFile(fd) {
			return new Promise((resolve) => {
				const fs = uni.getFileSystemManager();
				fs.close({
					fd,
					success: () => resolve(),
					fail: () => resolve()
				});
			});
		}

		yieldToUI() {
			return new Promise(resolve => setTimeout(resolve, 0));
		}

		async uploadPart(chunk, uploadUrl, partNumber, retries = 3) {
			for (let attempt = 1; attempt <= retries; attempt++) {
				if (this.cancelled) throw new Error('UPLOAD_CANCELLED');
				try {
					const response = await new Promise((resolve, reject) => {
						const requestTask = uni.request({
							url: uploadUrl,
							method: 'PUT',
							data: chunk,
							header: {
								'Content-Type': 'application/octet-stream'
							},
							dataType: 'text',
							success: (res) => {
								this.activeRequestTasks.delete(requestTask);
								resolve(res);
							},
							fail: (err) => {
								this.activeRequestTasks.delete(requestTask);
								reject(err);
							}
						});
						this.activeRequestTasks.add(requestTask);
					});

					if (response.statusCode !== 200) {
						throw new Error(`HTTP ${response.statusCode}`);
					}

					// 从响应头获取ETag并去除双引号
					const etag = response.header.ETag || response.header.etag || '';
					return etag.replace(/"/g, '');
					
				} catch (error) {
					if (this.cancelled) {
						throw new Error('UPLOAD_CANCELLED');
					}
					if (attempt < retries) {
						const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
						await new Promise(resolve => setTimeout(resolve, delay));
					} else {
						throw new Error(`分片${partNumber}上传失败: ${error.message}`);
					}
				}
			}
		}

		async completeMultipartUpload(initData, parts) {
			const formData = {
				taskId: initData.taskId,
				uploadId: initData.uploadId,
				objectKey: initData.objectKey,
        languageType: languageType.value,
				parts: parts.join(','),
			};

			const response = await new Promise((resolve, reject) => {
				uni.request({
					url: `${this.baseURL}/business/meeting/completeMultipartUpload`,
					method: 'POST',
					header: {
						'Authorization': 'Bearer ' + this.token,
						'clientid': this.clientId
					},
					data: formData,
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});

			const result = response.data;
			if (result.code !== 200) {
				throw new Error(result.msg || '完成上传失败');
			}
		}
	}

	const upLoadVedioFile = async (val, name) => {
		try {
			uploadProgress.value = 0
			currentUploadInitData.value = null
			// 获取文件信息
			const fileInfo = await new Promise((resolve, reject) => {
				uni.getFileInfo({
					filePath: val,
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});
			if (fileInfo && typeof fileInfo.size === 'number' && fileInfo.size > MAX_UPLOAD_SIZE) {
				uni.showToast({
					title: '文件大小不能超过150MB',
					icon: 'none',
					duration: 3000
				});
				isUpIng.value = false
				uploadProgress.value = 0
				currentUploader.value = null
				currentUploadInitData.value = null
				return
			}
			let lastProgressUpdateTime = 0;

			// 创建上传器
			const uploader = new MinioMultipartUploader({
				baseURL: env.baseURL,
				token: userStore.userInfo.token,
				clientId: env.VITE_APP_CLIENT_ID,
				onProgress: (progress, currentPart, totalParts, speed, uploadedSize) => {
					const now = Date.now();
					if (now - lastProgressUpdateTime < 250) return;
					lastProgressUpdateTime = now;
					uploadProgress.value = progress;
				},
				onError: (error) => {
					console.error('上传错误:', error);
				}
			});
			currentUploader.value = uploader

			// 执行分片上传
			const result = await uploader.uploadFile({
				path: val,
				name: name,
				size: fileInfo.size
			});
			currentUploadInitData.value = uploader.getInitData()

			if (uToastRef.value) {
				uToastRef.value.show({
					type: 'success',
					message: '上传成功',
					title: '上传成功'
				});
			}
			uni.setStorageSync('needRefreshList', true);
			uni.setStorageSync('needRefreshHome', true);
			uni.switchTab({
				url: '/pages/home/index'
			});
			isUpIng.value = false;
			currentUploader.value = null
			currentUploadInitData.value = null

		} catch (error) {
			if (error && error.message === 'UPLOAD_CANCELLED') {
				isUpIng.value = false
				uploadProgress.value = 0
				currentUploader.value = null
				currentUploadInitData.value = null
				return
			}
			if (!isAborting.value) {
				uni.showToast({
					title: '上传失败: ' + error.message,
					icon: 'none',
					duration: 3000
				});
			}
			isUpIng.value = false
			currentUploader.value = null
			currentUploadInitData.value = null
		}
	}

	const abortCurrentUpload = async () => {
		if (!isUpIng.value) return
		if (isAborting.value) return
		const uploader = currentUploader.value
		if (!uploader) return
		isAborting.value = true
		try {
			uploader.cancel()
			if (uploader.getInitData()) {
				await uploader.abortMultipartUpload()
			}
		} catch (e) {
			console.error('取消分片上传失败:', e)
		} finally {
			isUpIng.value = false
			uploadProgress.value = 0
			currentUploader.value = null
			currentUploadInitData.value = null
			isAborting.value = false
		}
	}

	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
	})

	onShow(() => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
	})

	onHide(() => {
		abortCurrentUpload()
	})

	onUnmounted(() => {
		abortCurrentUpload()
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

	.upload-limit-dialog {
		width: 290px;
		background-color: #ffffff;
		border-radius: 14px;
		padding: 18px 16px 14px 16px;
		box-sizing: border-box;
	}

	.upload-limit-title {
		font-size: 16px;
		font-weight: 700;
		color: #303133;
		text-align: center;
		margin-bottom: 10px;
	}

	.upload-limit-content {
		font-size: 13px;
		color: #606266;
		line-height: 1.5;
		text-align: left;
	}

	.upload-limit-actions {
		margin-top: 14px;
		display: flex;
		flex-direction: row;
		gap: 10px;
	}

	.upload-limit-btn {
		flex: 1;
		border-radius: 10px;
		font-size: 14px;
		padding: 10px 0;
		line-height: 1;
	}

	.upload-limit-btn.ghost {
		background-color: #f5f7fa;
		color: #303133;
	}

	.upload-limit-btn.primary {
		background-color: #007aff;
		color: #ffffff;
	}
	
	.language-selector {
		margin-bottom: 30px;
	}
	
	.language-label {
		font-size: 16px;
		color: #303133;
		font-weight: 600;
		margin-bottom: 15px;
	}
	
	.language-options {
		display: flex;
		flex-direction: row;
		gap: 20px;
	}
	
	.language-option {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 8px;
		padding: 12px 16px;
		background-color: #f5f7fa;
		border-radius: 8px;
		border: 2px solid transparent;
		transition: all 0.3s;
	}
	
	.language-option.active {
		background-color: #e3ecff;
		border-color: #007aff;
	}
	
	.language-option text {
		font-size: 15px;
		color: #606266;
	}
	
	.language-option.active text {
		color: #007aff;
		font-weight: 600;
	}
	
	.option-radio {
		width: 18px;
		height: 18px;
		border: 2px solid #c0c4cc;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s;
	}
	
	.language-option.active .option-radio {
		border-color: #007aff;
	}
	
	.option-radio-inner {
		width: 10px;
		height: 10px;
		background-color: #007aff;
		border-radius: 50%;
	}
	
	.uploading-tip {
		margin-top: 20px;
		padding: 14px 12px;
		background-color: #f5f7fa;
		border-radius: 10px;
	}

	.uploading-title {
		font-size: 14px;
		color: #303133;
		margin-bottom: 10px;
		font-weight: 600;
	}

	.uploading-sub {
		margin-top: 8px;
		font-size: 12px;
		color: #606266;
		text-align: right;
	}
</style>