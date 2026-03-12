<template>
	<view class="main">
		<view :style="{ height: navBarHeight + 'px', backgroundColor: navBarBg }" class="custom-nav-bar"
			style="transition: background-color 0.3s ease;">
			<view class="user-avatar" @click="goMyPage()">
				<!-- <up-image :src="imgSrc" width="100%" mode="scaleToFill"></up-image> -->
				<!-- <uni-icons custom-prefix="iconfont" type="icon-touxiang" size="25"></uni-icons> -->
				<image :src="userPic" mode="aspectFit"></image>
			</view>
		</view>
		<view class="image-container">
			<up-image src="https://www.zxsl.zxmap.cn/zxch-app/2025/07/01/936e27e9af7b4df2a8f46b159594d022.png"
				width="100%" mode="scaleToFill"></up-image>
		</view>
		<view class="main-content">
			<view class="tools">
				<view class="tools-main tools-main--record" @click="gotoRecord(0)">
					<view class="title-main">实时录音</view>
					<view class="tools-title">
						<view class="title-detail">
							<view>实时转写｜自动成稿</view>
							<view>要点提炼｜待办生成</view>
						</view>
					</view>
					<view class="tools-img">
						<image src="/static/image/maikefeng.png" mode="aspectFit"></image>
					</view>
				</view>
				<view class="tools-main tools-main--upload" @click="gotoRecord(1)">
					<view class="title-main">上传文件</view>
					<view class="tools-title">
						<view class="title-detail">
							<view>音频转写｜智能分段</view>
							<view>一键纪要｜结构整理</view>
						</view>
					</view>
					<view class="tools-img">
						<image src="/static/image/upload_file.png" mode="aspectFit"></image>
					</view>
				</view>
			</view>
			<view class="content-list">
				<view class="up-tabs-container"
					:style="{ position: upTabsPosition, top: upTabsTop, padding: upTabsPadding }"
					style="width: auto;display: flex;flex-direction: row;justify-content: space-between;align-items: center;">
					<view class="">
						<view class="">
							最近会议
						</view>
						<view class="gradient-line" style="width: 100%;margin-top: -13%;"></view>
					</view>
					<view class="up-tabs-more" @click="goList()">
						<view class="">
							查看全部
						</view>
						<uni-icons type="right" size="12" color="#000"></uni-icons>
					</view>
				</view>
				<view class="page-content">
					<view class="content-main" style="overflow-y: unset;">
						<view class="main-list" style="padding: 0 0 40px 0;">
							<view v-for="(value, key) in lessNewTaskList" :key="key">
								<!-- 标题部分 -->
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
							<view class="loading-footer_home" v-if="lessTaskList.length == 0">
								<image src="/static/image/noData.png" mode="aspectFit" style="width: 100%;">
								</image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view v-if="getToken()" id="noticeBtn" class="notice-fab" @click="openNoticePopup(false)">
			<uni-icons type="sound" size="22" color="#fff"></uni-icons>
			<view class="notice-fab__text">公告</view>
		</view>
		<FileTools />
		<view>
			<!-- 普通弹窗 -->
			<uni-popup ref="upPopupVal" background-color="#fff" type='bottom' borderRadius='20px 20px 0 0 '>
				<view class="popup-content">
					<view class="upPopup-title">
						<view class="">
							更多方式
						</view>
						<uni-icons type="closeempty" size="24" color="#363636" @click="closeUpPopup"></uni-icons>
					</view>
					<view class="upPopup-tool" @click="goUpRec">
						<view class="upPopup-tool_img">
							<uni-icons type="download" size="19" color="#363636"></uni-icons>
						</view>
						<view class="upPopup-tool_content">
							<view class="" style="font-weight: unset;">
								导入文件
							</view>
							<view class="upPopup-tool_content__small">
								导入本地音视频转写成总结与思维导图
							</view>
						</view>
					</view>
				</view>
			</uni-popup>
		</view>
		<up-toast ref="uToastRef"></up-toast>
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

		<view>
			<uni-popup ref="noticePopup" type="center" background-color="transparent" mask-background-color="rgba(0,0,0,0.55)" :isMaskClick="false" @maskClick="onNoticeMaskClick">
				<view class="notice-card" :style="noticeCardStyle">
					<view class="notice-card__header">
						<view class="notice-card__title">公告</view>
						<uni-icons type="closeempty" size="22" color="#363636" @click="closeNoticePopup(true)"></uni-icons>
					</view>
					<scroll-view class="notice-card__body" scroll-y="true">
						<view v-if="noticeLoading" class="notice-card__empty">加载中...</view>
						<view v-else-if="noticeList.length === 0" class="notice-card__empty">暂无公告</view>
						<view v-else class="notice-card__list">
							<view v-for="(n, idx) in noticeList" :key="n.noticeId || n.id || idx" class="notice-item">
								<view class="notice-item__title">{{ n.noticeTitle || n.title || '公告' }}</view>
								<rich-text class="notice-item__content" :nodes="n.noticeContent || n.content || ''"></rich-text>
								<view class="notice-item__time" v-if="n.updateTime">{{ n.updateTime }}</view>
							</view>
						</view>
					</scroll-view>
					<view class="notice-card__footer">
						<view class="notice-card__btn" @click="closeNoticePopup(true)">我知道了</view>
					</view>
				</view>
			</uni-popup>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		reactive,
		onMounted,
		onUnmounted,
		watch,
		nextTick
	} from 'vue';
	import {
		onShow,
		onHide,
		onPageScroll,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app'
	import {
		getToken,
		saveToken,
		removeToken
	} from '@/utils/auth';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		listAiTask,
		delAiTask,
		updateAiTask,
		cancelAiTask,
		listSystemNotice
	} from '../../api/index.js';
	import env from '@/env'
	import manifest from '@/manifest.json'
	import {
		getNewDateArr,
		getLatestTwoData
	} from '@/utils/list.js'
	import FileTools from '@/components/file-tools/index.vue'
	import userPic from '@/static/image/logo1.png'
	import {
		strFormatMonth,
		getWeekday
	} from '@/utils/format.js'
	import { getCurrentTeamId } from '@/utils/team.js'

	const upPopupVal = ref(null)
	const uToastRef = ref(null)
	const lessTaskList = ref([])
	const lessNewTaskList = ref([])
	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const navBarHeight = ref(0);
	const navBarBg = ref('transparent');
	const upTabsPosition = ref('unset');
	const upTabsPadding = ref('20px 0 10px 0')
	const upTabsTop = ref('');
	let navBarBottomY = 0;
	let upTabsTopY = 0;
	const isHomePageActive = ref(false); // 是否在首页
	const shareTask = ref(null)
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
	const cancelTask = ref(null)
	const changeId = ref(null)
	const noticePopup = ref(null)
	const noticeList = ref([])
	const noticeLoading = ref(false)
	const noticeCardStyle = ref('')
	const noticeClosing = ref(false)
	const NOTICE_READ_VERSION_KEY = 'noticeReadVersion'
	const NOTICE_READ_FINGERPRINT_KEY = 'noticeReadFingerprint'
	const latestNoticeFingerprint = ref('')

	const gotoRecord = (index) => {
		// goLogin()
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
		if (index == 0) {
			uni.navigateTo({
				url: '/subPackages/record/index?type=home'
			})
		} else {
			uni.navigateTo({
				url: '/subPackages/upload/index'
			})
		}
	}

	const handleData = (data) => {
		if (data.info == 0) {
			upPopupVal.value.open()
		} else {
			// goLogin()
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
				url: '/subPackages/record/index?type=home'
			})
		}
	};

	const closeUpPopup = () => {
		upPopupVal.value.close()
	}

	const goUpRec = () => {
		// goLogin()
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
			url: '/subPackages/upload/index'
		})
	}

	const goLogin = () => {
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
	}

	const listFetchState = reactive({
		lastFetchAt: 0,
		inflight: null
	})
	const LIST_FETCH_MIN_INTERVAL = 800

	const getList = async () => {
		try {
			const res = await listAiTask({
				userId: getCurrentTeamId() ? '' : userStore.userId,
				teamId: getCurrentTeamId() || '',
				pageNum: 1,
				pageSize: 3
			})
			const payload = res && res.data ? res.data : res
			const code = payload && (payload.code !== undefined ? payload.code : payload.status)
			if (code !== undefined && code !== null && Number(code) !== 200) {
				return
			}
			const rows =
				(payload && payload.rows) ||
				(payload && payload.data && payload.data.rows) ||
				(payload && payload.data && payload.data.data && payload.data.data.rows) ||
				(payload && payload.data && payload.data.data) ||
				[]
			const safeRows = Array.isArray(rows) ? rows : []
			lessTaskList.value = safeRows
			lessNewTaskList.value = getLatestTwoData(lessTaskList.value)
		} catch (e) {
			// ignore
		}
	}

	const refreshListIfNeeded = (opts = {}) => {
		if (!getToken()) return Promise.resolve()
		if (!isHomePageActive.value) return Promise.resolve()
		const force = !!opts.force
		const now = Date.now()
		if (!force && listFetchState.inflight) return listFetchState.inflight
		if (!force && listFetchState.lastFetchAt && now - listFetchState.lastFetchAt < LIST_FETCH_MIN_INTERVAL) return Promise.resolve()
		listFetchState.lastFetchAt = now
		listFetchState.inflight = Promise.resolve()
			.then(() => getList())
			.catch(() => {})
			.finally(() => {
				listFetchState.inflight = null
			})
		return listFetchState.inflight
	}

	const goList = () => {
		uni.switchTab({
			url: '/pages/list/index'
		})
	}

	const goMyPage = () => {
		uni.navigateTo({
			url: '/pages/my/index'
			// url: '/pages/my/test'
		})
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
			await refreshListIfNeeded({ force: true })
			uni.$emit('refreshList', true)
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
			await refreshListIfNeeded({ force: true })
			uni.$emit('refreshList', true)
			await delClose()
		} else {
			uni.showToast({
				title: '删除失败,请重试',
				icon: 'fail',
				icon: 'none'
			})
			alertDelDialog.value.close()
		}
	}

	const delClose = () => {
		changeId.value = null
		alertDelDialog.value.close()
	}

	onPageScroll(async (e) => {
		const scrollTop = e.scrollTop;
		navBarBg.value = scrollTop >= navBarHeight.value - 20 ? '#f5f7fb' : 'transparent'
		const shouldFix = scrollTop + navBarBottomY >= upTabsTopY;
		upTabsPosition.value = shouldFix ? 'fixed' : 'unset';
		upTabsPadding.value = shouldFix ? '20px 20px 10px 20px' : '20px 0 10px 0';
		upTabsTop.value = shouldFix ? `${navBarHeight.value}px` : '';
	});

	const getElementPosition = (selector) => {
		return new Promise((resolve) => {
			uni.createSelectorQuery()
				.select(selector)
				.boundingClientRect((res) => resolve(res))
				.exec();
		});
	};

	const showDetail = (val) => {
		if (isOssInvalid(val)) {
			uni.showToast({ title: '文件上传异常中断，请重新上传', icon: 'none' })
			return
		}
		uni.navigateTo({
			url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
		});
	}

	const isOssInvalid = (item) => {
		if (!item) return true
		const ossId = item.ossId
		const ossIdEmpty = ossId === undefined || ossId === null || ossId === ''
		return ossIdEmpty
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
		const label = getDayLabel(item.updateTime)
		const direct = pickFirst(item, ['meetingTime', 'taskTime', 'timeRange'])
		if (direct) return `${label} ${direct}`.trim()
		const start = pickFirst(item, ['meetingStartTime', 'startTime', 'taskStartTime', 'beginTime'])
		const end = pickFirst(item, ['meetingEndTime', 'endTime', 'taskEndTime', 'finishTime'])
		if (start && end) return `${label} ${formatHm(start)}-${formatHm(end)}`.trim()
		const ct = item.updateTime ? formatHm(item.updateTime) : ''
		return `${label} ${ct}`.trim()
	}

	const formatAttendee = (item) => {
		const raw = pickFirst(item, ['teamUserCount'])
		if (raw === '' || raw === undefined || raw === null) return ''
		const n = Number(raw)
		if (!Number.isFinite(n)) return ''
		return `${n}人参会`
	}

	// 检查 taskStatus 并设置定时器
	const intervalId = ref(null); // 让 Vue 追踪 intervalId

	// 修改后的 watch
	watch(lessTaskList, (newList) => {
		if (!isHomePageActive.value) return;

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

	// 封装轮询方法
	const startPolling = () => {
		if (!intervalId.value && isHomePageActive.value) {
			intervalId.value = setInterval(() => {
				refreshListIfNeeded({ force: true });
			}, 3000);
		}
	}

	const stopPolling = () => {
		clearInterval(intervalId.value);
		intervalId.value = null;
	}

	const onStopHomeWatch = () => {
		isHomePageActive.value = false;
		clearInterval(intervalId.value);
		intervalId.value = null;
	}

	const onRefreshHomeList = (e) => {
		if (e) {
			refreshListIfNeeded({ force: true })
		}
	}

	const cancelLoad = (taskId) => {
		changeId.value = taskId;
		cancelTask.value.open();
	}

	const cancelConfirm = async () => {
		const res = await cancelAiTask(changeId.value)
		if (res.data.code == 200) {
			uni.showToast({
				title: res.data.msg,
				icon: 'none'
			});
			await refreshListIfNeeded({ force: true })
			uni.$emit('refreshList', true)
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

	const cancelClose = () => {
		cancelTask.value.close()
	}

	onMounted(async () => {
		isHomePageActive.value = true;
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$on('stopHomeWatch', onStopHomeWatch);
		uni.$on('clikTabNum', handleData);
		uni.$off('refreshHomeList');
		uni.$on('refreshHomeList', onRefreshHomeList);
		try {
			const res = await uni.getSystemInfo();
			// 获取状态栏高度（刘海高度）
			const statusBarHeight = res.statusBarHeight;
			// 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
			const defaultNavBarHeight = res.platform === 'ios' ? 54 : 58;
			// 计算自定义导航栏的高度
			navBarHeight.value = statusBarHeight + defaultNavBarHeight;

			const navBarRect = await getElementPosition('.custom-nav-bar');
			navBarBottomY = navBarRect.bottom;

			const upTabsRect = await getElementPosition('.up-tabs-container');
			upTabsTopY = upTabsRect.top;
		} catch (error) {
			console.error('获取设备信息失败:', error);
		}
	})

	onUnmounted(() => {
		isHomePageActive.value = false;
		uni.$off('stopHomeWatch', onStopHomeWatch);
		uni.$off('clikTabNum', handleData);
		uni.$off('refreshHomeList', onRefreshHomeList);
	});

	// 页面显示时监听事件
	onShow(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		isHomePageActive.value = true;
		refreshListIfNeeded({ force: false })
		Promise.resolve()
			.then(() => initNoticeAutoPopup())
			.catch(() => {})
		if (uni.getStorageSync('needRefreshHome')) {
			refreshListIfNeeded({ force: true })
			uni.removeStorageSync('needRefreshHome');
		}
		if (
			lessTaskList.value?.some(item => item.taskStatus == "0" || item.taskStatus == "1") &&
			!lessTaskList.value?.some(item => isOssInvalid(item))
		) {
			startPolling();
		}
	});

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
			path: '/pages/home/index',
			imageUrl: 'https://www.zxsl.zxmap.cn/zxch-app/2025/07/01/936e27e9af7b4df2a8f46b159594d022.png'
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
			imageUrl: 'https://www.zxsl.zxmap.cn/zxch-app/2025/07/01/936e27e9af7b4df2a8f46b159594d022.png'
		}
	});

	// 页面隐藏时移除监听
	onHide(() => {
		isHomePageActive.value = false;
	});

	const fetchNoticeList = async () => {
		noticeLoading.value = true
		try {
			const res = await listSystemNotice({
				pageNum: 1,
				pageSize: 10,
				clientId: env.VITE_APP_CLIENT_ID,
        status: '0'
			})
			const rows = res?.data?.rows || res?.data?.data || []
			noticeList.value = Array.isArray(rows) ? rows : []
			const first = noticeList.value && noticeList.value.length > 0 ? noticeList.value[0] : null
			if (first) {
				const id = first.noticeId || first.id || ''
				const t = first.updateTime || first.update_time || first.modifyTime || first.updateTime || ''
				latestNoticeFingerprint.value = `${id}_${t}`
			} else {
				latestNoticeFingerprint.value = ''
			}
		} finally {
			noticeLoading.value = false
		}
	}

	const openNoticePopup = async (isAuto) => {
		await fetchNoticeList()
		noticeCardStyle.value = ''
		noticeClosing.value = false
		noticePopup.value && noticePopup.value.open()
	}

	const onNoticeMaskClick = () => {
		closeNoticePopup(true)
	}

	const closeNoticePopup = async (animated) => {
		if (noticeClosing.value) return
		if (!animated) {
			noticeClosing.value = true
			noticePopup.value && noticePopup.value.close()
			if (latestNoticeFingerprint.value) {
				uni.setStorageSync(NOTICE_READ_FINGERPRINT_KEY, latestNoticeFingerprint.value)
			}
			return
		}
		noticeClosing.value = true
		try {
			const [cardRect, btnRect] = await new Promise((resolve) => {
				const q = uni.createSelectorQuery()
				q.select('.notice-card').boundingClientRect()
				q.select('#noticeBtn').boundingClientRect()
				q.exec((res) => resolve(res || []))
			})
			if (!cardRect || !btnRect) {
				closeNoticePopup(false)
				return
			}
			const cardCx = cardRect.left + cardRect.width / 2
			const cardCy = cardRect.top + cardRect.height / 2
			const btnCx = btnRect.left + btnRect.width / 2
			const btnCy = btnRect.top + btnRect.height / 2
			const dx = btnCx - cardCx
			const dy = btnCy - cardCy
			noticeCardStyle.value = `transform: translate(${dx}px, ${dy}px) scale(0.12); opacity: 0; transition: transform 360ms ease, opacity 360ms ease;`
			setTimeout(() => {
				noticePopup.value && noticePopup.value.close()
				if (latestNoticeFingerprint.value) {
					uni.setStorageSync(NOTICE_READ_FINGERPRINT_KEY, latestNoticeFingerprint.value)
				}
			}, 380)
		} catch (e) {
			closeNoticePopup(false)
		}
	}

	const initNoticeAutoPopup = async () => {
		try {
			const res = await listSystemNotice({
				pageNum: 1,
				pageSize: 1,
				clientId: env.VITE_APP_CLIENT_ID,
				status: '0'
			})
			const rows = res?.data?.rows || res?.data?.data || []
			const first = Array.isArray(rows) && rows.length > 0 ? rows[0] : null
			if (!first) return
			const id = first.noticeId || first.id || ''
			const t = first.updateTime || first.update_time || first.modifyTime || first.updateTime || ''
			latestNoticeFingerprint.value = `${id}_${t}`
			const readFp = uni.getStorageSync(NOTICE_READ_FINGERPRINT_KEY) || ''
			if (latestNoticeFingerprint.value && latestNoticeFingerprint.value !== readFp) {
				openNoticePopup(true)
			}
		} catch (e) {
			// ignore
		}
	}
</script>

<style>
	.main {
		/* position: relative; */
		/* height: 100vh; */
		/* 铺满整个屏幕高度 */
	}

	.notice-fab {
		position: fixed;
		right: 10px;
		bottom: 20px;
		z-index: 2;
		width: 56px;
		height: 56px;
		border-radius: 999px;
		background-color: #4f84ff;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-shadow: 0 10px 24px rgba(79, 132, 255, 0.28);
	}

	.notice-fab__text {
		margin-top: 2px;
		font-size: 10px;
		line-height: 1;
		color: #fff;
	}

	.notice-card {
		width: 80vw;
		max-width: 520px;
		background-color: #fff;
		border-radius: 16px;
		overflow: hidden;
		opacity: 1;
		transform: translate(0, 0) scale(1);
		transform-origin: center;
	}

	.notice-card__header {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 14px 14px 10px 14px;
		border-bottom: 1px solid #f1f2f4;
	}

	.notice-card__title {
		font-size: 16px;
		font-weight: 700;
		color: #1f2329;
	}

	.notice-card__body {
		max-height: 52vh;
		padding: 12px 14px;
		box-sizing: border-box;
	}

	.notice-card__empty {
		padding: 22px 0;
		text-align: center;
		color: #909399;
		font-size: 13px;
	}

	.notice-item {
		padding: 10px 0;
		border-bottom: 1px solid #f5f7fb;
	}

	.notice-item:last-child {
		border-bottom: none;
	}

	.notice-item__title {
		font-size: 14px;
		font-weight: 700;
		color: #1f2329;
    margin-bottom: 8px;
  }

	.notice-item__content {
		font-size: 13px;
		line-height: 1.6;
		color: #606266;
		word-break: break-word;
	}

	.notice-item__time {
		margin-top: 8px;
		font-size: 11px;
		color: #909399;
	}

	.notice-card__footer {
		padding: 12px 14px 14px 14px;
		border-top: 1px solid #f1f2f4;
	}

	.notice-card__btn {
		width: 100%;
		height: 40px;
		border-radius: 10px;
		background-color: #4f84ff;
		color: #fff;
		font-size: 14px;
		font-weight: 700;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.user-avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		position: absolute;
		bottom: 0;
		left: 10px;
		background-color: #f5f7fb;
		backdrop-filter: blur(5px);
	}

	.user-avatar image {
		width: 100%;
		height: 100%;
	}

	.image-container {
		position: relative;
		z-index: 1;
		overflow: hidden;
	}

	.image-container::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 90rpx;
		background: linear-gradient(180deg, rgba(245, 247, 251, 0), rgba(245, 247, 251, 1));
		pointer-events: none;
	}

	.main-content {
		position: relative;
		margin-top: -32rpx;
		background-color: #f5f7fb;
		border-radius: 28px 28px 0 0;
		padding: 22px 20px 20px 20px;
		z-index: 2;
		box-sizing: border-box;
		border-top: 1px solid rgba(255, 255, 255, 0.7);
		box-shadow: 0 -10px 26px rgba(31, 35, 41, 0.06);
	}

	.tools {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		gap: 12px;
	}

	.tools-main {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		flex: 1;
		min-height: 92px;
		border-radius: 18px;
		padding: 14px 12px;
		box-sizing: border-box;
		border: 1px solid rgba(255, 255, 255, 0.7);
		box-shadow: 0 12px 26px rgba(31, 35, 41, 0.10);
		position: relative;
		overflow: hidden;
	}

	.tools-main::after {
		content: '';
		position: absolute;
		left: -10px;
		bottom: -10px;
		width: 72px;
		height: 72px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.18);
		transform: rotate(12deg);
		pointer-events: none;
	}

	.tools-main--record {
		background: linear-gradient(135deg, #245bff 0%, #6a8cff 58%, #8bb2ff 100%);
		padding-left: 18px;
		padding-right: 12px;
	}

	.tools-main--record .tools-img {
		position: absolute;
		left: 12px;
		bottom: 12px;
	}

	.tools-main--record .title-main {
		color: #fff;
		font-weight: 700;
		font-size: 19px;
		position: absolute;
		left: 12px;
		top: 12px;
	}

	.tools-main--record .tools-title {
		flex: 1;
		min-width: 0;
		padding-left: 75px;
		padding-top: 42px;
		padding-bottom: 10px;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: flex-start;
	}

	.tools-main--record .title-detail {
		padding: 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: flex-start;
	}

	.tools-main--record .title-detail view {
		display: block;
		width: 100%;
		text-align: right;
		white-space: nowrap;
		overflow: visible;
		text-overflow: unset;
	}

	.tools-main--upload {
		background: linear-gradient(135deg, #eef6ff 0%, #e7fbf4 55%, #f3f7ff 100%);
		border-color: rgba(79, 132, 255, 0.14);
		box-shadow: 0 12px 26px rgba(31, 35, 41, 0.06);
		padding-left: 12px;
		padding-right: 18px;
	}

	.tools-main--upload::before {
		content: '';
		position: absolute;
		right: -10px;
		top: -10px;
		width: 72px;
		height: 72px;
		border-radius: 999px;
		background: linear-gradient(135deg, rgba(79, 132, 255, 0.28), rgba(103, 194, 58, 0.18));
		transform: rotate(12deg);
		pointer-events: none;
	}

	.tools-main--upload .title-main {
		position: absolute;
		left: 12px;
		top: 12px;
		color: #2a3757;
		padding-top: 0;
		font-weight: 700;
    	font-size: 19px;
	}

	.tools-main--upload .tools-title {
		flex: 1;
		min-width: 0;
		padding-top: 32px;
		padding-left: 0;
		padding-right: 72px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: flex-start;
		text-align: left;
		color: #2a3757;
	}

	.tools-main--upload .title-detail {
		padding: 0;
		text-align: left;
	}

	.tools-title {
		color: #fff;
		padding: 0;
		min-width: 0;
		flex: 1;
	}

	.title-detail {
		font-size: 12px;
		padding: 10px 0;
		line-height: 1.5;
	}

	.title-detail view {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	@media screen and (max-width: 360px) {
		.title-detail {
			font-size: 11px;
			line-height: 1.4;
			padding: 8px 0;
		}
		.title-main {
			font-size: 18px;
		}
		.tools-img {
			width: 52px;
			height: 52px;
			border-radius: 14px;
		}
	}

	.tools-img {
		width: 56px;
		height: 56px;
		flex-shrink: 0;
		border-radius: 16px;
		display: grid;
		place-items: center;
	}

	.tools-img image {
		width: 100%;
		height: 100%;
	}

	.popup-content {
		padding: 20px;
		background-color: #f5f7fb;
		font-weight: 600;
		color: #363636;
		font-size: 18px;
	}

	.upPopup-title {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.upPopup-tool {
		background-color: #fff;
		border-radius: 20px;
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 20px;
		margin-top: 20px;
	}

	.upPopup-tool_img {
		background-color: #f5f7fb;
		border-radius: 15px;
		width: 35px;
		height: 35px;
		display: grid;
		place-items: center;
	}

	.upPopup-tool_content {
		line-height: 1.5;
		margin-left: 15px;
	}

	.upPopup-tool_content__small {
		font-size: 11px;
		color: #909399;
		font-weight: unset;
		margin-top: 10px;
	}

	.up-tabs-more {
		border: 1px solid #ececec;
		background-color: #fff;
		padding: 8px;
		display: flex;
		flex-direction: row;
		align-items: center;
		font-size: 12px;
		border-radius: 5px;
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

	.loading-footer_home {
		width: 100%;
		margin-top: 20px;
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

	::v-deep .uni-swipe {
		margin-bottom: 20px;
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
	}

	::v-deep .uni-swipe_button-group>.uni-swipe_button:nth-child(2) {
		border-radius: 0 15px 15px 0;
	}

	::v-deep .uni-searchbar {
		padding: 10px 0;
	}

</style>