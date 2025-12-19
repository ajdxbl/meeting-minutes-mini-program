<template>
	<view class="attachments-page">
		<view class="attachments-header">
			<text class="attachments-title">会议附件</text>
			<text class="attachments-subtitle">支持预览/保存：{{ supportedFileFormatsText }}</text>
		</view>

		<view v-if="isLoadingFiles" class="attachments-loading">
			<text>加载中...</text>
		</view>
		<view v-else>
			<view v-if="meetingFiles.length === 0" class="attachments-empty">
				<text>暂无附件</text>
			</view>
			<view v-else class="attachments-file-list">
				<view v-for="item in meetingFiles" :key="getMeetingFileKey(item)" class="attachments-card">
					<view class="attachments-card__main" @click="previewMeetingFile(item)">
						<view class="attachments-card__icon">
							<up-icon :name="getFileIconName(item)" size="20" color="#4f84ff"></up-icon>
						</view>
						<view class="attachments-card__meta">
							<text class="attachments-card__name">{{ getMeetingFileName(item) }}</text>
							<view class="attachments-card__badges">
								<text class="attachments-badge">{{ getFileExtLabel(item) }}</text>
								<text v-if="!canPreview(item)" class="attachments-badge attachments-badge--muted">不可预览</text>
							</view>
						</view>
					</view>
					<view class="attachments-card__actions">
						<view class="attachments-action-btn" :class="{ disabled: !canPreview(item) }" @click.stop="previewMeetingFile(item)">预览</view>
						<view class="attachments-action-btn attachments-action-btn--secondary" @click.stop="saveMeetingFile(item)">保存</view>
						<view class="attachments-action-btn attachments-action-btn--danger" @click.stop="deleteMeetingFileByItem(item)">删除</view>
					</view>
				</view>
			</view>
		</view>

		<view class="attachments-actions">
			<up-button :disabled="!taskId || isUploadingFile" size="small" type="primary" text="上传附件" @click="chooseAndUploadMeetingFile"></up-button>
		</view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import { useAuthStore } from '@/store/index.js'
	import env from '@/env'
	import { listMeetingFile, deleteMeetingFile } from '../../api/index.js'

	const userStore = useAuthStore()
	const taskId = ref('')
	const meetingFiles = ref([])
	const isLoadingFiles = ref(false)
	const isUploadingFile = ref(false)
	const supportedFileFormatsText = 'pdf、doc/docx、xls/xlsx、ppt/pptx、jpg/png/gif/webp'
	const allowedExtSet = new Set([
		'pdf',
		'doc',
		'docx',
		'xls',
		'xlsx',
		'ppt',
		'pptx',
		'jpg',
		'jpeg',
		'png',
		'gif',
		'webp'
	])
	const imageExtSet = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp'])

	onLoad((options) => {
		taskId.value = options?.taskId || ''
		if (!taskId.value) {
			uni.showToast({ title: 'taskId 缺失', icon: 'none' })
			return
		}
		uni.setNavigationBarTitle({ title: '附件' })
	})

	onShow(async () => {
		if (taskId.value) {
			await loadMeetingFiles()
		}
	})

	const loadMeetingFiles = async () => {
		if (!taskId.value) return
		isLoadingFiles.value = true
		try {
			const res = await listMeetingFile({ taskId: taskId.value })
			const data = res?.data
			if (data?.code === 200) {
				meetingFiles.value = data.rows || data.data || []
			} else {
				uni.showToast({
					title: data?.msg || '获取附件失败',
					icon: 'none'
				})
			}
		} catch (e) {
			uni.showToast({ title: '获取附件失败', icon: 'none' })
		} finally {
			isLoadingFiles.value = false
		}
	}

	const getMeetingFileKey = (item) => {
		return item?.fileId || item?.id || item?.meetingFileId || item?.ossId || item?.url || item?.fileUrl || JSON.stringify(item)
	}

	const getMeetingFileName = (item) => {
		return item?.fileName || item?.name || item?.originalFilename || item?.originalName || item?.url || item?.fileUrl || '附件'
	}

	const getMeetingFileUrl = (item) => {
		return item?.ossUrl || item?.fileUrl || item?.filePath || item?.fileAddress || item?.fileLink || ''
	}

	const getFileExt = (val) => {
		if (!val || typeof val !== 'string') return ''
		const cleaned = val.split('?')[0].split('#')[0]
		const lastDot = cleaned.lastIndexOf('.')
		if (lastDot <= -1) return ''
		return cleaned.slice(lastDot + 1).toLowerCase()
	}

	const getItemExt = (item) => {
		return (
			getFileExt(item?.fileName) ||
			getFileExt(item?.name) ||
			getFileExt(item?.originalFilename) ||
			getFileExt(item?.originalName) ||
			getFileExt(getMeetingFileUrl(item))
		)
	}

	const getFileExtLabel = (item) => {
		const ext = getItemExt(item)
		return ext ? ext.toUpperCase() : 'FILE'
	}

	const isImageFile = (item) => {
		const ext = getItemExt(item)
		return !!ext && imageExtSet.has(ext)
	}

	const canPreview = (item) => {
		const ext = getItemExt(item)
		return !!ext && allowedExtSet.has(ext)
	}

	const getFileIconName = (item) => {
		const ext = getItemExt(item)
		if (imageExtSet.has(ext)) return 'photo'
		if (ext === 'pdf') return 'file-text'
		if (ext === 'doc' || ext === 'docx') return 'file-text'
		if (ext === 'xls' || ext === 'xlsx') return 'file-text'
		if (ext === 'ppt' || ext === 'pptx') return 'file-text'
		return 'file'
	}

	const downloadToTemp = async (url) => {
		const res = await uni.downloadFile({ url })
		if (res?.statusCode === 200 && res?.tempFilePath) {
			return res.tempFilePath
		}
		return ''
	}

	const previewMeetingFile = async (item) => {
    console.log(item)
		const url = getMeetingFileUrl(item)
		if (!url) {
			uni.showToast({ title: '附件地址缺失', icon: 'none' })
			return
		}
		if (!canPreview(item)) {
			uni.showToast({ title: '该格式暂不支持预览', icon: 'none' })
			return
		}
		if (isImageFile(item)) {
			uni.previewImage({ urls: [url] })
			return
		}
		try {
			uni.showLoading({ title: '打开中' })
			const tempPath = await downloadToTemp(url)
			if (!tempPath) {
				uni.showToast({ title: '打开失败', icon: 'none' })
				return
			}
			await uni.openDocument({ filePath: tempPath, showMenu: true })
		} catch (e) {
			uni.showToast({ title: '打开失败', icon: 'none' })
		} finally {
			uni.hideLoading()
		}
	}

	const openMeetingFile = async (item) => {
		await previewMeetingFile(item)
	}

	const saveMeetingFile = async (item) => {
		const url = getMeetingFileUrl(item)
		if (!url) {
			uni.showToast({ title: '附件地址缺失', icon: 'none' })
			return
		}
		try {
			uni.showLoading({ title: '保存中', mask: true })
			const tempPath = await downloadToTemp(url)
			if (!tempPath) {
				uni.showToast({ title: '保存失败', icon: 'none' })
				return
			}
			const savedPath = await new Promise((resolve, reject) => {
				uni.saveFile({
					tempFilePath: tempPath,
					success: (res) => resolve(res?.savedFilePath || ''),
					fail: reject
				})
			})
			if (!savedPath) {
				uni.showToast({ title: '保存失败', icon: 'none' })
				return
			}
			uni.showToast({ title: '已保存', icon: 'none' })
		} catch (e) {
			uni.showToast({ title: '保存失败', icon: 'none' })
		} finally {
			uni.hideLoading()
		}
	}

	const chooseAndUploadMeetingFile = async () => {
		if (!taskId.value) {
			uni.showToast({ title: 'taskId 缺失', icon: 'none' })
			return
		}
		if (isUploadingFile.value) return
		try {
			isUploadingFile.value = true
			const chooseRes = await new Promise((resolve, reject) => {
				if (typeof wx !== 'undefined' && wx.chooseMessageFile) {
					wx.chooseMessageFile({
						count: 1,
						type: 'all',
						success: resolve,
						fail: reject
					})
					return
				}
				if (uni && typeof uni.chooseFile === 'function') {
					uni.chooseFile({
						count: 1,
						success: resolve,
						fail: reject
					})
					return
				}
				reject(new Error('choose file not supported'))
			})

			const file = chooseRes?.tempFiles?.[0] || chooseRes?.tempFilePaths?.[0]
			const filePath = typeof file === 'string' ? file : file?.path
			const fileName = typeof file === 'string' ? file : file?.name
			if (!filePath) {
				uni.showToast({ title: '未选择文件', icon: 'none' })
				return
			}
			const selectedExt = getFileExt(fileName || filePath)
			if (!selectedExt || !allowedExtSet.has(selectedExt)) {
				uni.showToast({ title: '仅支持上传可预览格式文件', icon: 'none' })
				return
			}

			uni.showLoading({ title: '上传中', mask: true })
			const uploadRes = await uni.uploadFile({
				url: `${env.baseURL}/business/meeting/uploadFile`,
				filePath,
				name: 'file',
				formData: { taskId: taskId.value },
				header: {
					Authorization: `Bearer ${userStore?.userInfo?.token || ''}`,
					clientid: env.VITE_APP_CLIENT_ID,
					'Content-Type': 'multipart/form-data'
				}
			})

			if (uploadRes?.statusCode === 200) {
				let parsed = null
				try {
					parsed = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
				} catch (e) {
					parsed = null
				}
				if (parsed?.code === 200) {
					uni.showToast({ title: '上传成功', icon: 'none' })
					await loadMeetingFiles()
				} else {
					uni.showToast({ title: parsed?.msg || '上传失败', icon: 'none' })
				}
			} else {
				uni.showToast({ title: '上传失败', icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: '上传失败', icon: 'none' })
		} finally {
			uni.hideLoading()
			isUploadingFile.value = false
		}
	}

	const deleteMeetingFileByItem = async (item) => {
		const id = item?.fileId || item?.id || item?.meetingFileId || item?.ossId
		if (!id) {
			uni.showToast({ title: 'fileId 缺失', icon: 'none' })
			return
		}
		uni.showModal({
			title: '提示',
			content: '确认删除该附件？',
			success: async (res) => {
				if (!res.confirm) return
				try {
					uni.showLoading({ title: '删除中', mask: true })
					const delRes = await deleteMeetingFile(id)
					const data = delRes?.data
					if (data?.code === 200) {
						uni.showToast({ title: '删除成功', icon: 'none' })
						await loadMeetingFiles()
					} else {
						uni.showToast({ title: data?.msg || '删除失败', icon: 'none' })
					}
				} catch (e) {
					uni.showToast({ title: '删除失败', icon: 'none' })
				} finally {
					uni.hideLoading()
				}
			}
		})
	}
</script>

<style scoped>
	.attachments-page {
		padding: 14px 16px 110px 16px;
		box-sizing: border-box;
		background: #ffffff;
	}

	.attachments-header {
		padding: 6px 2px 14px 2px;
	}

	.attachments-title {
		font-size: 16px;
		font-weight: 700;
		color: #303133;
		display: block;
	}

	.attachments-subtitle {
		margin-top: 6px;
		font-size: 12px;
		color: #909399;
		display: block;
		line-height: 1.4;
	}

	.attachments-actions {
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		width: calc(100vw - 32px);
		position: fixed;
		bottom: 18px;
		left: 50%;
		transform: translateX(-50%);
		padding: 12px;
		box-sizing: border-box;
		background: rgba(255, 255, 255, 0.92);
		border-radius: 14px;
		backdrop-filter: blur(10px);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
	}

	.attachments-loading {
		padding: 12px 0;
		text-align: center;
		color: #909399;
		font-size: 13px;
	}

	.attachments-empty {
		padding: 12px 0;
		text-align: center;
		color: #909399;
		font-size: 13px;
	}

	.attachments-file-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.attachments-card {
		border-radius: 14px;
		background: #f7f9ff;
		padding: 12px;
		box-sizing: border-box;
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
	}

	.attachments-card__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 10px;
	}

	.attachments-card__icon {
		width: 36px;
		height: 36px;
		border-radius: 12px;
		background: rgba(79, 132, 255, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.attachments-card__meta {
		flex: 1;
		min-width: 0;
	}

	.attachments-card__name {
		font-size: 13px;
		color: #303133;
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		display: block;
	}

	.attachments-card__badges {
		margin-top: 6px;
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 6px;
	}

	.attachments-badge {
		font-size: 11px;
		color: #4f84ff;
		background: rgba(79, 132, 255, 0.14);
		padding: 2px 8px;
		border-radius: 999px;
	}

	.attachments-badge--muted {
		color: #909399;
		background: rgba(144, 147, 153, 0.12);
	}

	.attachments-card__actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
	}

	.attachments-action-btn {
		font-size: 12px;
		color: #4f84ff;
		padding: 6px 10px;
		border-radius: 10px;
		background: rgba(79, 132, 255, 0.12);
	}

	.attachments-action-btn--secondary {
		color: #18b566;
		background: rgba(24, 181, 102, 0.12);
	}

	.attachments-action-btn--danger {
		color: #fa3534;
		background: rgba(250, 53, 52, 0.12);
	}

	.attachments-action-btn.disabled {
		opacity: 0.45;
	}
</style>
