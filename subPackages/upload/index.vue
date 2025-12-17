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

	const closeUploadLimitDialog = () => {
		uploadLimitDialog.value && uploadLimitDialog.value.close()
	}
	
	const selectLanguage = (type) => {
		if (!isUpIng.value) {
			languageType.value = type
		}
	}

	onLoad((options) => {
		const inviterUserId = options && options.inviterUserId ? String(options.inviterUserId) : ''
		if (inviterUserId) {
			uni.setStorageSync('pendingInviterUserId', inviterUserId)
		}
	})

	onShareAppMessage(() => {
		return {
			title: '邀请你注册 会议听悟',
			path: `/subPackages/upload/index?inviterUserId=${encodeURIComponent(userStore.userId || '')}`,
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
				upLoadVedioFile(filePath, fileName)
			},
			fail: (err) => {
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
		}

		async calculateOptimalSettings(fileSize) {
			// 默认6个分片
			const targetParts = 6;
			const networkSpeed = 300; // 假设300Mbps
			return { targetParts, networkSpeed };
		}

		async uploadFile(file, languageType = 'dialect') {
			const initData = await this.initiateMultipartUpload(file);
			const parts = await this.uploadAllParts(file, initData);
			await this.completeMultipartUpload(initData, parts, languageType);
			return { success: true, taskId: initData.taskId };
		}

		async initiateMultipartUpload(file) {
			const settings = await this.calculateOptimalSettings(file.size);
			
			const fileName = file && file.name ? file.name : '';
			const fileSize = file && typeof file.size === 'number' ? file.size : '';
			const targetParts = settings && settings.targetParts ? settings.targetParts : '';
			const url = `${this.baseURL}/business/meeting/initiateMultipartUpload` +
				`?fileName=${encodeURIComponent(fileName)}` +
				`&fileSize=${encodeURIComponent(fileSize)}` +
				`&targetParts=${encodeURIComponent(targetParts)}` +
				`&teamId=${getCurrentTeamId()}`;

			const response = await new Promise((resolve, reject) => {
				uni.request({
					url,
					method: 'POST',
					header: {
						'Authorization': 'Bearer ' + this.token,
						'clientid': this.clientId
					},
					data: {},
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});

			const result = response.data;
			if (result.code !== 200) {
				throw new Error(result.msg || '初始化失败');
			}

			const data = result.data;
			this.partSize = data.partSize;
			this.concurrency = data.totalParts;

			if (this.onAnalysis) {
				this.onAnalysis({
					networkSpeed: settings.networkSpeed,
					targetParts: settings.targetParts,
					partSize: data.partSize,
					estimatedParts: data.totalParts,
					concurrency: data.totalParts
				});
			}

			return data;
		}

		async uploadAllParts(file, initData) {
			const { partUrls, totalParts } = initData;
			const parts = new Array(totalParts);
			let uploadedSize = 0;
			const startTime = Date.now();

			// 读取文件内容
			const fileContent = await this.readFile(file.path);

			// 并行分片上传
			for (let i = 0; i < totalParts; i += this.concurrency) {
				const batch = [];
				
				for (let j = 0; j < this.concurrency && i + j < totalParts; j++) {
					const index = i + j;
					const partNumber = index + 1;
					const start = index * this.partSize;
					const end = Math.min(start + this.partSize, file.size);
					const chunk = fileContent.slice(start, end);

					batch.push(
						this.uploadPart(chunk, partUrls[index].uploadUrl, partNumber)
							.then(etag => {
								parts[index] = `${partNumber}:${etag}`;
								
								uploadedSize += chunk.byteLength;
								const progress = Math.round((uploadedSize / file.size) * 100);
								const elapsed = (Date.now() - startTime) / 1000;
								const speed = uploadedSize / elapsed / 1024 / 1024;
								
								this.onProgress(progress, partNumber, totalParts, speed, uploadedSize);
							})
					);
				}
				
				await Promise.all(batch);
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

		async uploadPart(chunk, uploadUrl, partNumber, retries = 3) {
			for (let attempt = 1; attempt <= retries; attempt++) {
				try {
					const response = await new Promise((resolve, reject) => {
						uni.request({
							url: uploadUrl,
							method: 'PUT',
							data: chunk,
							header: {
								'Content-Type': 'application/octet-stream'
							},
							dataType: 'text',
							success: (res) => resolve(res),
							fail: (err) => reject(err)
						});
					});

					if (response.statusCode !== 200) {
						throw new Error(`HTTP ${response.statusCode}`);
					}

					// 从响应头获取ETag并去除双引号
					const etag = response.header.ETag || response.header.etag || '';
					return etag.replace(/"/g, '');
					
				} catch (error) {
					if (attempt < retries) {
						const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
						await new Promise(resolve => setTimeout(resolve, delay));
					} else {
						throw new Error(`分片${partNumber}上传失败: ${error.message}`);
					}
				}
			}
		}

		async completeMultipartUpload(initData, parts, languageType) {
			const formData = {
				taskId: initData.taskId,
				uploadId: initData.uploadId,
				objectKey: initData.objectKey,
				parts: parts.join(','),
				languageType: languageType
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
			// 获取文件信息
			const fileInfo = await new Promise((resolve, reject) => {
				uni.getFileInfo({
					filePath: val,
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});

			// 创建上传器
			const uploader = new MinioMultipartUploader({
				baseURL: env.baseURL,
				token: userStore.userInfo.token,
				clientId: env.VITE_APP_CLIENT_ID,
				onProgress: (progress, currentPart, totalParts, speed, uploadedSize) => {
					// 更新进度
					uni.showLoading({
						title: `上传中 ${progress}%`,
						mask: true
					});
				},
				onError: (error) => {
					console.error('上传错误:', error);
				}
			});

			// 执行分片上传
			const result = await uploader.uploadFile({
				path: val,
				name: name,
				size: fileInfo.size
			}, languageType.value);

			uni.hideLoading();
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
			isUpIng.value = false;

		} catch (error) {
			uni.hideLoading();
			uni.showToast({
				title: '上传失败: ' + error.message,
				icon: 'none',
				duration: 3000
			});
			isUpIng.value = false;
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
</style>