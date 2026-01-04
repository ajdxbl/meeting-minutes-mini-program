<template>
	<view>
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<!-- <view class="user-avatar" @click="goBack">
				<up-icon class="user-avatar_img" size="20" :bold="true" name="arrow-left"></up-icon>
				<view class="user-avatar_item">
					我创建的
				</view>
			</view> -->
		</view>
		<view class="up-tabs-container" :style="{top:navBarHeight + 'px'}">
			<view class="">
				<view class="">
					会议记录
				</view>
				<view class="gradient-line"></view>
			</view>
			<uni-search-bar v-model="searchValue" bgColor="#fff" radius="15" placeholder="请输入名称" clearButton="auto"
				cancelButton="none" @confirm="search" @clear="clearSearch" />
		</view>
		<view class="page-content" :style="{ marginTop: `calc(${navBarHeight + tabTowHeight - 28}px)` }">
			<scroll-view class="content-main" scroll-y="true" @scrolltolower="onScrollToLower"
				:style="{ height: scrollViewHeight + 'px' }">
				<view class="main-list">
					<view v-for="(value, key) in aiNewTaskList" :key="key">
						<view class="main-box_text">
							<text>{{ strFormatMonth(key) }} {{ getWeekday(key) }}</text>
						</view>
						<view class="">
							<uni-swipe-action>
								<uni-swipe-action-item v-for="item in value" :key="item.taskId"
									:right-options="isOssInvalid(item) || item.taskStatus == 2 || item.taskStatus == 3 || item.taskStatus == 4 ? rightOptions : []"
									@click="bindClick($event,item)">
									<view class="" @click="showDetail(item)">
										<view class="card-header">
											<view class="main-box_title">
												{{item.taskName.slice(0, -4)}}
											</view>
                      <view v-if="isOssInvalid(item)">
                          <view class="status-badge status-badge--danger">异常</view>
                      </view> 
                      <view v-else>
                        <view v-if="item.taskStatus == 2" class="status-badge status-badge--success">已完成</view>
                        <view v-else-if="item.taskStatus == 0" class="status-badge status-badge--processing">处理中</view>
                        <button v-else-if="item.taskStatus == 1" class="status-badge status-badge--outline" @click.stop="cancelLoad(item.taskId)">撤销</button>
                        <view v-else-if="item.taskStatus == 3" class="status-badge status-badge--danger">失败</view>
                        <view v-else-if="item.taskStatus == 4" class="status-badge status-badge--muted">已撤销</view>
                      </view> 

										</view>
										<view v-if="isOssInvalid(item)" class="upload-error-tip">文件上传异常中断，请重新上传</view>
										<view class="card-desc" v-else>{{ item.taskContent}}</view>
										<view class="card-footer">
											<view class="card-meta">
												<view class="meta-item">
													<uni-icons type="clock" size="14" color="#909399"></uni-icons>
													<text class="meta-text">{{ formatMeetingTime(item) }}</text>
												</view>
												<view class="meta-item" v-if="formatAttendee(item)">
													<uni-icons type="person" size="14" color="#909399"></uni-icons>
													<text class="meta-text">{{ formatAttendee(item) }}</text>
												</view>
											</view>
											<button v-if="item.taskStatus == 2" class="card-share-btn" open-type="share" :data-taskid="item.taskId" :data-taskname="item.taskName" @click.stop="prepareShare(item)">
												<uni-icons type="paperplane" size="18" color="#909399"></uni-icons>
											</button>
										</view>
									</view>
								</uni-swipe-action-item>
							</uni-swipe-action>
						</view>
					</view>
					<!-- 底部加载状态提示 -->
					<view v-if="aiTaskList.length!=0" class="loading-footer">
						<text v-if="noMore">没有更多了~</text>
						<text v-else-if="loading">加载中...</text>
					</view>
					<view v-else class="loading-footer_home">
						<image src="/static/image/noData.png" mode="aspectFit" style="width: 100%;">
						</image>
					</view>
				</view>
			</scroll-view>
		</view>
		<uni-fab ref="fab" :pattern="pattern" horizontal="right" @fabClick="fabClick" />
		<view>
			<!-- 输入框示例 -->
			<uni-popup ref="inputDialog" type="dialog">
				<view class="dialog-rename">
					<view class="">
						<view class="dialog-rename-title">
							重命名
						</view>
						<view class="dialog-rename-input">
							<input v-model="newRecName" type="text" name="" id="" />
						</view>
					</view>
					<view class="flex-between-mian">
						<view class="dialog-rename_btn" @click="dialogInputClose">取消</view>
						<view class="dialog-rename_btn dialog-rename_btn__left" @click="dialogInputConfirm">保存</view>
					</view>
				</view>
				<!-- <uni-popup-dialog ref="inputClose" mode="input" cancelText="取消" confirmText="保存" title="重命名"
					:value="newRecName" placeholder="请输入内容" @confirm="dialogInputConfirm"
					@close="dialogInputClose"></uni-popup-dialog> -->
			</uni-popup>
		</view>
		<view>
			<uni-popup ref="alertDelDialog" type="dialog">
				<uni-popup-dialog type="info" cancelText="否" confirmText="是" title="删除" content="是否删除当前数据?"
					@confirm="delConfirm" @close="delClose"></uni-popup-dialog>
			</uni-popup>
		</view>
		<view>
			<uni-popup ref="cancelTask" type="dialog">
				<uni-popup-dialog type="info" cancelText="否" confirmText="是" title="结束任务" content="是否取消当前文件的处理?"
					@confirm="cancelConfirm" @close="cancelClose"></uni-popup-dialog>
			</uni-popup>
		</view>
		<up-toast ref="uToastRef"></up-toast>
	</view>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		onMounted,
		onUnmounted,
		reactive,
		watch,
		nextTick
	} from 'vue';
	import {
		onShow,
		onHide,
		onPageScroll,
		onReady,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app'
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		listAiTask,
		delAiTask,
		updateAiTask,
		getAiTask,
		cancelAiTask
	} from '../../api/index.js';
	import {
		useRecordingStore
	} from '@/store/useRecordingStore';
	import {
		recReq,
		startRecordingWithVisualization,
		stopRecording,
		pauseRecording,
		resumeRecording,
		getRecorder,
		isRecording,
		getWaveView,
		getABufData,
		getRecpowert
	} from '@/utils/globalRecorder';
	import {
		getNewDateArr
	} from '@/utils/list.js'
	import {
		strFormatMonth,
		getWeekday
	} from '@/utils/format.js'
	import {
		getToken,
		saveToken,
		removeToken
	} from '@/utils/auth';
	import { getCurrentTeamId } from '@/utils/team.js'

	const navBarHeight = ref(0);
	const userStore = useAuthStore();
	const aiTaskList = ref([])
	const aiNewTaskList = ref([])
	const userId = ref(userStore.userId);
	const isListPageActive = ref(false); // 是否在列表页面
	const recordStore = useRecordingStore();
	const scrollViewHeight = ref(0);
	const tabTowHeight = ref(0)

	const queryParams = reactive({
		pageNum: 1,
		pageSize: 10,
		userId: getCurrentTeamId() ? '' : userStore.userId,
    teamId: getCurrentTeamId() || '',
		orderByColumn: 'create_time',
		isAsc: 'desc'
	})
	const total = ref()
	// 新增状态变量
	const loading = ref(false) // 加载中状态
	const noMore = ref(false) // 数据全部加载完成标志
	const pageRequestId = ref(0) // 分页加载请求序列号（用于丢弃过期响应）
	const refreshRequestId = ref(0) // 轮询刷新请求序列号（用于丢弃过期响应）
	const pattern = reactive({
		icon: 'mic-filled'
	})
	const searchValue = ref('')
	const rightOptions = reactive([{
		text: '重命名',
		style: {
			backgroundColor: '#007aff',
			color: '#fff',
			height: '100%' // 与 main-box 的高度一致
		}
	}, {
		text: '删除',
		style: {
			backgroundColor: '#dd524d',
			color: '#fff',
			height: '100%' // 与 main-box 的高度一致
		}
	}])
	const inputDialog = ref(null)
	const newRecName = ref('')
	const suffixName = ref('')
	const alertDelDialog = ref(null)
	const changeId = ref(null)
	const uToastRef = ref(null)
	const intervalId = ref(null); // 让 Vue 追踪 intervalId
	const isLoadFirst = ref(false)
	const cancelTask = ref(null)
	const shareTask = ref(null)
	let refreshListTimer = null

	const goBack = () => {}

	const showDetail = (val) => {
		if (isOssInvalid(val)) {
			uni.showToast({ title: '文件上传异常中断，请重新上传', icon: 'none' })
			return
		}
		uni.navigateTo({
			url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
		});
	}

	const prepareShare = (item) => {
		shareTask.value = item || null
	}

	const getDayLabel = (dateStr) => {
		if (!dateStr) return ''
		const d = new Date(dateStr.replace(/-/g, '/'))
		if (Number.isNaN(d.getTime())) return ''
		const now = new Date()
		const ymd = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
		const today = ymd(now)
		const target = ymd(d)
		if (target === today) return '今天'
		const y = new Date(now)
		y.setDate(now.getDate() - 1)
		if (target === ymd(y)) return '昨天'
		return target
	}

	const pickFirst = (obj, keys) => {
		for (const k of keys) {
			const v = obj && obj[k]
			if (v !== undefined && v !== null && v !== '') return v
		}
		return ''
	}

	const formatHm = (val) => {
		if (!val) return ''
		const str = String(val)
		const t = str.includes(' ') ? str.split(' ')[1] : str
		return t.length >= 5 ? t.slice(0, 5) : t
	}

	const formatMeetingTime = (item) => {
		if (!item) return ''
		const label = getDayLabel(item.createTime)
		const direct = pickFirst(item, ['meetingTime', 'taskTime', 'timeRange'])
		if (direct) return `${label} ${direct}`.trim()
		const start = pickFirst(item, ['meetingStartTime', 'startTime', 'taskStartTime', 'beginTime'])
		const end = pickFirst(item, ['meetingEndTime', 'endTime', 'taskEndTime', 'finishTime'])
		if (start && end) return `${label} ${formatHm(start)}-${formatHm(end)}`.trim()
		const ct = item.createTime ? formatHm(item.createTime) : ''
		return `${label} ${ct}`.trim()
	}

	const formatAttendee = (item) => {
		const raw = pickFirst(item, ['teamUserCount'])
		if (raw === '' || raw === undefined || raw === null) return ''
		const n = Number(raw)
		if (!Number.isFinite(n)) return ''
		return `${n}人参会`
	}

	const deepEqual = (obj1, obj2) => {
		if (obj1 === obj2) return true;

		if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
			return false;
		}

		const keys1 = Object.keys(obj1);
		const keys2 = Object.keys(obj2);

		if (keys1.length !== keys2.length) return false;

		for (let key of keys1) {
			if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) {
				return false;
			}
		}

		return true;
	}

	/* 表格操作 */
	/** 查询ai任务列表 */
	const getList = async (isRefresh) => {
		queryParams.userId = getCurrentTeamId() ? '' : userStore.userId,
		queryParams.teamId = getCurrentTeamId() || ''
		try {
			if (!isRefresh) {
				if (loading.value || noMore.value) return
				loading.value = true
			}

			const localPageNum = isRefresh ? 1 : queryParams.pageNum
			const reqId = isRefresh ? ++refreshRequestId.value : ++pageRequestId.value
			const reqParams = {
				...queryParams,
				pageNum: localPageNum
			}

			if (isRefresh) {
				// **仅获取第一页的数据**
				const res = await listAiTask(reqParams);
				if (reqId !== refreshRequestId.value) return
				const newData = res.data.rows;
				let updatedAny = false

				// **仅更新 taskStatus === 0 的数据**
				aiTaskList.value = aiTaskList.value.map(item => {
					if (item.taskStatus == 0 || item.taskStatus == 1) {
						const updatedItem = newData.find(newItem => newItem.taskId == item.taskId);
						if (updatedItem) updatedAny = true
						return updatedItem ? updatedItem : item; // 只替换有更新的任务
					}
					return item;
				});
				if (updatedAny) {
					uni.$emit('refreshHomeList', true)
				}

				// 重置页码
				// queryParams.pageNum = 1;
				// noMore.value = false;
			} else {
				const res = await listAiTask(reqParams)
				if (reqId !== pageRequestId.value) return
				const newData = res.data.rows;
				// 首屏加载
				if (localPageNum === 1) {
					aiTaskList.value = newData
				}
				// 滚动加载更多
				else {
					const indexById = new Map(aiTaskList.value.map((it, idx) => [it.taskId, idx]))
					const merged = [...aiTaskList.value]
					for (const it of newData) {
						const existingIdx = indexById.get(it.taskId)
						if (existingIdx !== undefined) {
							merged[existingIdx] = it
						} else {
							merged.push(it)
							indexById.set(it.taskId, merged.length - 1)
						}
					}
					aiTaskList.value = merged
				}

				// 判断是否还有更多数据
				if (aiTaskList.value?.length >= res.data.total || newData?.length < queryParams.pageSize) {
					noMore.value = true
				}

				// 页码递增（需要放在数据合并之后）
				if (newData?.length > 0) {
					queryParams.pageNum = localPageNum + 1
				}
			}
			aiNewTaskList.value = getNewDateArr(aiTaskList.value)
		} catch (error) {
			console.error('加载失败:', error)
		} finally {
			if (!isRefresh) {
				loading.value = false
			}
		}
	};

	// 滚动到底部触发
	const onScrollToLower = () => {
		if (!noMore.value && !loading.value) getList(false)
	}

	// 定义搜索方法，当 @confirm 事件触发时调用
	const search = async (e) => {
		queryParams.keyword = e.value
		await reGetList()
	};

	const clearSearch = async () => {
		delete queryParams.keyword
		searchValue.value = ''
		await reGetList()
	}

	const bindClick = async (e, item) => {
		changeId.value = item.taskId
		if (e.index == 0) {
			if (item.taskName.includes('.')) {
				let parts = item.taskName.split('.'); // ["example", "com"]
				newRecName.value = parts[0]
				suffixName.value = parts[1]
			} else {
				newRecName.value = item.taskName
				suffixName.value = ''
			}
			await nextTick();
			inputDialog.value.open();
		} else {
			alertDelDialog.value.open()
		}
	}

	const dialogInputClose = () => {
		changeId.value = null
		newRecName.value = '请输入名称'
		suffixName.value = ''
		inputDialog.value.close()
	}

	const dialogInputConfirm = async () => {
		const {
			data
		} = await updateAiTask({
			userId: userStore.userId,
			taskId: changeId.value,
			taskName: newRecName.value + '.' + suffixName.value
		})
		if (data.code == 200) {
			uni.showToast({
				title: '修改成功',
				icon: 'none'
			});
			// 在本地数据中更新任务名称
			aiTaskList.value = aiTaskList.value.map(item => {
				if (item.taskId === changeId.value) {
					return {
						...item,
						taskName: newRecName.value + '.' + suffixName.value
					};
				}
				return item;
			});
			// 更新 aiNewTaskList
			aiNewTaskList.value = getNewDateArr(aiTaskList.value);
			uni.$emit('refreshHomeList', true)
			await dialogInputClose()
		} else {
			uni.showToast({
				title: '修改失败,请重试',
				icon: 'fail',
				icon: 'none'
			})
			inputDialog.value.close()
		}
	}

	const delConfirm = async () => {
		const {
			data
		} = await delAiTask(changeId.value)
		if (data.code == 200) {
			uni.showToast({
				title: '删除成功',
				icon: 'none'
			});
			// 在本地数据中移除任务
			aiTaskList.value = aiTaskList.value.filter(item => item.taskId !== changeId.value);
			// 更新 aiNewTaskList
			aiNewTaskList.value = getNewDateArr(aiTaskList.value);
			uni.$emit('refreshHomeList', true)
			await delClose()
		} else {
			uni.showToast({
				title: '删除失败,请重试',
				icon: 'none'
			})
			alertDelDialog.value.close()
		}
	}

	const delClose = () => {
		changeId.value = null
		alertDelDialog.value.close()
	}

	const reGetList = async () => {
		if (loading.value) return
		pageRequestId.value++
		aiTaskList.value = []
		queryParams.pageNum = 1
		noMore.value = false; // 重置加载状态
		return getList(false)
	}

	onMounted(async () => {
		isListPageActive.value = true;
		uni.$emit('stopHomeWatch'); // 通知首页停止监听
		try {
			const res = await uni.getSystemInfo();
			// 获取状态栏高度（刘海高度）
			const statusBarHeight = res.statusBarHeight;
			// 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
			const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48;
			// 计算自定义导航栏的高度
			navBarHeight.value = statusBarHeight + defaultNavBarHeight;
			scrollViewHeight.value = res.windowHeight - navBarHeight.value - tabTowHeight.value;
		} catch (error) {
			console.error('获取设备信息失败:', error);
		}
		queryParams.pageNum = 1 // 重置页码
		noMore.value = false
		if (recordStore.isRecording) {
			uni.showToast({
				title: '录音继续中，可点击右下角浮层回到录音页',
				icon: 'none'
			})
		}
	});

	const fabClick = () => {
		if (!getToken()) {
			uToastRef.value.show({
				type: 'default',
				message: '请先登录',
				title: '请先登录'
			});
			uni.navigateTo({
				url: '/pages/login'
			})
			return
		}
		uni.navigateTo({
			url: '/subPackages/record/index?type=list'
		})
	}

	// 封装轮询方法
	const startPolling = () => {
		if (!intervalId.value && isListPageActive.value) {
			intervalId.value = setInterval(() => {
				getList(true);
			}, 3000);
		}
	}

	const stopPolling = () => {
		clearInterval(intervalId.value);
		intervalId.value = null;
	}

	const cancelLoad = (taskId) => {
		changeId.value = taskId;
		cancelTask.value.open();
	}

	const cancelClose = () => {
		cancelTask.value.close()
	}

	// 根据列表状态自动启停轮询
	watch(aiTaskList, (newList) => {
		if (!isListPageActive.value) return;
		if (
			newList?.some(item => item.taskStatus == "0" || item.taskStatus == "1") &&
			!newList?.some(item => isOssInvalid(item))
		) {
			startPolling();
		} else {
			stopPolling();
		}
	}, {
		deep: true
	});

	const cancelConfirm = async () => {
		const res = await cancelAiTask(changeId.value)
		if (res.data.code == 200) {
			uni.showToast({
				title: res.data.msg,
				icon: 'none'
			});
			await reGetList()
			uni.$emit('refreshHomeList', true)
			await cancelClose()
		} else {
			uni.showToast({
				title: res.data.msg,
				icon: 'fail',
				icon: 'none'
			})
			cancelClose()
		}
	}

	onShow(async () => {
		isListPageActive.value = true;
		uni.$emit('stopHomeWatch'); // 通知首页停止监听
		uni.$off('refreshList');
		uni.$on('refreshList', (e) => {
			if (e) {
				if (aiTaskList.value?.some(item => isOssInvalid(item))) return
				if (refreshListTimer) return
				refreshListTimer = setTimeout(async () => {
					refreshListTimer = null
					await reGetList()
				}, 200)
				// queryParams.pageNum = 1
				// noMore.value = false; // 重置加载状态
				// aiTaskList.value = []
				// getList(false)
			}
		});

		let shouldRefresh = false
		if (getToken()) {
			shouldRefresh = true
		}
		if (uni.getStorageSync('needRefreshList')) {
			shouldRefresh = true
			isLoadFirst.value = true
			uni.removeStorageSync('needRefreshList');
		}
		if (shouldRefresh) {
			await reGetList()
		}
		if (
			aiTaskList.value?.some(item => item.taskStatus == "0" || item.taskStatus == "1") &&
			!aiTaskList.value?.some(item => isOssInvalid(item))
		) {
			startPolling();
		}
	});

	onHide(() => {
		isListPageActive.value = false;
		if (refreshListTimer) {
			clearTimeout(refreshListTimer)
			refreshListTimer = null
		}
		clearInterval(intervalId.value);
		intervalId.value = null;
	});

	onUnmounted(() => {
		isListPageActive.value = false;
		isLoadFirst.value = false
		if (refreshListTimer) {
			clearTimeout(refreshListTimer)
			refreshListTimer = null
		}
		if (intervalId.value) {
			clearInterval(intervalId.value);
			intervalId.value = null;
		}
	});

	uni.$on('stopListWatch', () => {
		isListPageActive.value = false;
		clearInterval(intervalId.value);
		intervalId.value = null;
	});

	onReady(() => {
		// 获取系统窗口高度
		const systemInfo = uni.getSystemInfoSync()
		nextTick(() => {
			// 获取 tabs 组件高度
			uni.createSelectorQuery()
				.select('.up-tabs-container')
				.boundingClientRect(rect => {
					tabTowHeight.value = rect.height
				})
				.exec()
		})
	})

	onShareAppMessage((res) => {
		const dataset = res && res.target && res.target.dataset ? res.target.dataset : {}
		const id = dataset.taskid || (shareTask.value && shareTask.value.taskId) || ''
		const name = dataset.taskname || (shareTask.value && shareTask.value.taskName) || ''
		if (res && res.from === 'button' && id) {
			const title = name ? name.slice(0, -4) + ' - 会议纪要' : '会议纪要详情'
			return {
				title,
				path: `/pages/list/detail?taskId=${id}`,
				imageUrl: '/static/image/detail.jpg'
			}
		}
		return {
			title: '智能会议纪要助手',
			path: '/pages/list/index',
			imageUrl: '/static/image/detail.jpg'
		}
	});

	onShareTimeline(() => {
		const id = (shareTask.value && shareTask.value.taskId) || ''
		const name = (shareTask.value && shareTask.value.taskName) || ''
		if (id) {
			const title = name ? name.slice(0, -4) + ' - 会议纪要' : '会议纪要详情'
			return {
				title,
				query: `taskId=${id}`,
				imageUrl: '/static/image/detail.jpg'
			}
		}
		return {
			title: '智能会议纪要助手',
			query: '',
			imageUrl: '/static/image/detail.jpg'
		}
	});

	const isOssInvalid = (item) => {
		if (!item) return true
		const ossId = item.ossId
		const ossUrl = item.ossUrl
		const ossIdEmpty = ossId === undefined || ossId === null || ossId === ''
		const ossUrlEmpty = ossUrl === undefined || ossUrl === null || ossUrl === ''
		return ossIdEmpty || ossUrlEmpty
	}
</script>

<style>
	.custom-nav-bar {
		position: fixed;
		/* 让导航栏固定在顶部 */
		top: 0;
		left: 0;
		width: 100%;
		z-index: 999;
		background: #f5f7fb;
		/* 防止透明导致内容穿透 */
		/* 确保在最上层 */
		/* display: flex;
		align-items: center;
		justify-content: center; */
	}

	.up-tabs-container {
		position: fixed;
		left: 0;
		right: 0;
		background-color: #f5f7fb;
		z-index: 1;
		font-size: 20px;
		padding: 0 20px;
		width: 100%;
		z-index: 999;
		height: unset;
		box-sizing: border-box;
	}

	.gradient-line {
		width: 30%;
		height: 10px;
		/* 线的高度 */
		background: linear-gradient(to right, #2979ff, transparent);
		border-radius: 10px 0 0 10px;
		margin-top: -3%;
	}

	.user-avatar {
		position: absolute;
		left: 15px;
		bottom: 10px;
		overflow: hidden;
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: baseline;
	}

	.user-avatar_item {
		margin-left: 2px;
		font-size: 20px;
		font-weight: 700;
	}

	.page-content {
		flex: 1;
	}

	.content-main {
		overflow-y: auto;
	}

	.main-list {
		/* display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding: 20px 10px; */
		height: 100%;
		padding: 20px;
		/* display: flex;
		flex-wrap: wrap;
		gap: 15px; */
	}

	.card-header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.status-badge {
		flex-shrink: 0;
		padding: 2px 10px;
		border-radius: 999px;
		font-size: 12px;
		line-height: 18px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid transparent;
		background-color: #f5f7fb;
		color: #606266;
	}

	.status-badge--success {
		background-color: rgba(103, 194, 58, 0.12);
		border-color: rgba(103, 194, 58, 0.28);
		color: #2e7d32;
	}

	.status-badge--processing {
		background-color: rgba(79, 132, 255, 0.12);
		border-color: rgba(79, 132, 255, 0.28);
		color: #2b5bd7;
	}

	.status-badge--danger {
		background-color: rgba(250, 53, 52, 0.12);
		border-color: rgba(250, 53, 52, 0.28);
		color: #d93025;
	}

	.status-badge--muted {
		background-color: rgba(144, 147, 153, 0.12);
		border-color: rgba(144, 147, 153, 0.28);
		color: #909399;
	}

	.status-badge--outline {
		background-color: #fff;
		border-color: #4f84ff;
		color: #4f84ff;
	}

	.card-desc {
		word-break: break-all;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		font-size: 13px;
		margin-top: 10px;
		line-height: 1.5;
		color: #606266;
	}

	.upload-error-tip {
		margin-top: 10px;
		padding: 8px 10px;
		border-radius: 10px;
		font-size: 12px;
		line-height: 1.4;
		color: #ef4444;
		background: rgba(239, 68, 68, 0.10);
		border: 1px solid rgba(239, 68, 68, 0.18);
	}

	.card-footer {
		margin-top: 12px;
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.card-meta {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.meta-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 4px;
		color: #909399;
		font-size: 12px;
		min-width: 0;
	}

	.meta-text {
		white-space: nowrap;
	}

	.card-share-btn {
		padding: 0;
		margin: 0;
		background-color: transparent;
		border: none;
		line-height: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.card-share-btn::after {
		border: none;
		background-color: transparent;
	}

	::v-deep .uni-swipe {
		margin-bottom: 20px;
	}

	::v-deep .uni-swipe_button-group>.uni-swipe_button:nth-child(2) {
		border-radius: 0 15px 15px 0;
	}

	::v-deep .uni-searchbar {
		padding: 10px 0 !important;
	}

	::v-deep .uni-searchbar__box {
		border: 1px solid #ececec;
	}

  .cancel-btn {
		border: 1px solid #4f84ff;
		background-color: #fff;
		color: #4f84ff;
		padding: 4px 10px;
		border-radius: 20px;
		font-size: 12px;
		line-height: 1;
	}

  ::v-deep .uni-swipe_text--center {
		width: 100%;
		min-width: 0;
		border-radius: 15px;
		border: 1px solid #ececec;
		box-sizing: border-box;
		padding: 20px 10px;
		/* box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); */
		overflow: hidden;
		word-break: break-word;
		background-color: #fff;
	}
</style>