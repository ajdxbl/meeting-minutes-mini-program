<template>
	<view class="container">
		<web-view :src="htmlUrl" :style="{ height: '100vh', width: '100%' }"
			@message="onMessage"></web-view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from 'vue';
	import {
		onReady,
		onLoad
	} from '@dcloudio/uni-app' // 新增引入

	// 假设你需要传递一个参数，设置 URL 参数
	// let htmlUrl = ref('https://www.zxsl.zxmap.cn/jsMind');
	let htmlUrl = ref('http://192.168.110.112:5500/index.html');
	// let htmlUrl = ref('https://witutu.github.io/mindMap');
	const mindData = ref()
	const taskId = ref(null)
	const userId = ref(null)

	const onMessage = (e) => {
		console.log('✅ 收到 web-view 消息:', e.detail);
		let res = e.detail.data[0]
		if (res.format == 'image') {
			exportAsImage(res.mindData)
		} else {
			exportAsPDF(res.mindData)
		}
	}

	const requestAlbumAuthorize = () => {
		return new Promise((resolve, reject) => {
			uni.getSetting({
				success(res) {
					if (res.authSetting['scope.writePhotosAlbum']) {
						// 已授权
						resolve()
					} else {
						// 请求授权
						uni.authorize({
							scope: 'scope.writePhotosAlbum',
							success() {
								resolve()
							},
							fail() {
								// 用户拒绝授权，弹窗引导
								uni.showModal({
									title: '授权提示',
									content: '需要授权访问相册权限，才能保存图片，请前往设置打开权限。',
									showCancel: false,
									success() {
										reject(new Error('无权限保存图片'))
									}
								})
							}
						})
					}
				},
				fail(err) {
					reject(err)
				}
			})
		})
	}


	const exportAsPDF = (pdfBase64Data) => {
			console.log('导出为Pdf');
			
			const base64 = pdfBase64Data.replace(/^data:application\/pdf;base64,/, '');
			const buffer = wx.base64ToArrayBuffer(base64);

			const fileName = `mindmap_${Date.now()}.pdf`;
			const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;

			const fs = wx.getFileSystemManager();
			fs.writeFile({
				filePath,
				data: buffer,
				encoding: 'binary',
				success: () => {
					console.log('✅ 已保存到:', filePath);

					// 👉 可直接打开 PDF
					wx.openDocument({
						filePath,
						fileType: 'pdf',
						success: () => {
							uni.showToast({
								title: '打开 PDF 成功',
								icon: 'success'
							});
						},
						fail: (err) => {
							console.error('❌ 打开 PDF 失败:', err);
							uni.showToast({
								title: '打开 PDF 失败',
								icon: 'none'
							});
						}
					});

					// ❗️如果想长期保存，可用 wx.saveFile:
					// wx.saveFile({
					//   tempFilePath: filePath,
					//   success: (res) => {
					//     console.log('永久保存路径:', res.savedFilePath);
					//   }
					// });

				},
				fail: (err) => {
					console.error('❌ 写文件失败:', err);
					uni.showToast({
						title: '保存失败',
						icon: 'error'
					});
				}
			});
			}

			const exportAsImage = async (base64Data) => {
				console.log('导出为图片');
				try {
					// #ifdef MP-WEIXIN
					// 先请求权限
					await requestAlbumAuthorize()
					// #endif
					// 去掉 base64 头部
					const base64 = base64Data.replace(/^data:image\/\w+;base64,/, '')
					const filePath = `${wx.env.USER_DATA_PATH}/mindmap_${Date.now()}.png`
					const buffer = uni.base64ToArrayBuffer(base64)

					// 写文件
					await new Promise((resolve, reject) => {
						const fs = wx.getFileSystemManager()
						fs.writeFile({
							filePath,
							data: buffer,
							encoding: 'binary',
							success() {
								resolve()
							},
							fail(err) {
								reject(err)
							}
						})
					})

					// 保存到相册
					await new Promise((resolve, reject) => {
						wx.saveImageToPhotosAlbum({
							filePath,
							success(res) {
								resolve(res)
							},
							fail(err) {
								reject(err)
							}
						})
					})

					uni.showToast({
						title: '保存成功',
						icon: 'success'
					})
				} catch (err) {
					console.error('保存图片失败:', err)
					uni.showToast({
						title: '保存失败',
						icon: 'error'
					})
				}
			}

			onLoad((options) => {
				// 从路由参数获取 taskId
				if (options.mindData) {
					// mindData.value = JSON.parse(options.mindData)
					taskId.value = options.mindData
					userId.value = options.userId	
				}
			})

			onMounted(async () => {
				// if(!mindData.value) return
				// htmlUrl.value = `${htmlUrl.value}?data=${encodeURIComponent(encodeURIComponent(JSON.stringify(mindData.value)))}`;
				// console.log('公司的方式', htmlUrl.value);
				if (!taskId.value) return
				htmlUrl.value = `${htmlUrl.value}?data=${taskId.value}&userId=${userId.value}`;
				console.log('公司的方式', htmlUrl.value);
			});
</script>

<style>
	.container {
		width: 100%;
		height: 100vh;
	}
</style>