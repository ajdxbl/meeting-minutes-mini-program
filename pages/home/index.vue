<template>
	<view class="main">
		<view :style="{ height: navBarHeight + 'px', backgroundColor: navBarBg }" class="custom-nav-bar" style="transition: background-color 0.3s ease;">
			<view class="user-avatar">
				<uni-icons type="person" size="25"></uni-icons>
				<!-- <image :src="userPic" mode="aspectFit"></image> -->
			</view>
		</view>
		<view class="image-container">
			<up-image :src="imgSrc" width="100%" mode="scaleToFill"></up-image>
		</view>
		<view class="main-content">
			<view class="tools">
				<view class="tools-main" @click="gotoRecord(0)">
					<view class="tools-title">
						<view class="title-main">
							实时录音
						</view>
						<view class="title-detail">
							<view>实时收入 | 会议纪要</view>
							<view>会议总结 | 思维导图</view>
						</view>
					</view>
					<view class="tools-img">
						<image src="/static/image/maikefeng.png" mode="aspectFit" style="width: 100%;height: 100%;">
						</image>
					</view>
				</view>
				<view class="tools-main" style="background-color: #e4f1ff;width: 45%;" @click="gotoRecord(1)">
					<view class="tools-title" style="color: #565f7f;">
						<view class="title-main">
							上传文件
						</view>
						<view class="title-detail">
							<view>上传多种类别</view>
							<view>AI智能识别</view>
						</view>
					</view>
					<view class="tools-img">
						<image src="/static/image/upload_file.png" mode="aspectFit" style="width: 100%;height: 100%;">
						</image>
					</view>
				</view>
			</view>
			<view class="content-list">
				<view class="up-tabs-container" :style="{ position: upTabsPosition, top: upTabsTop }" style="width: auto;display: flex;flex-direction: row;justify-content: space-between;align-items: center;padding: 20px 20px 0 20px">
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
						<view class="main-list" style="padding: 0 10px 10px 20px;">
							<view v-for="(value, key) in lessNewTaskList" :key="key">
								<!-- 标题部分 -->
								<view class="main-box_text">
									<text>{{ strFormatMonth(key) }} {{ getWeekday(key) }}</text>
								</view>
								<view class="">
									<view class="main-box" v-for="item in value" :key="item.taskId" @click="showDetail(item)"
										:style="item.taskStatus == 2 ? '' : 'pointer-events: none;' ">
										<view class="">
											<view class=""
												style="display: flex;flex-direction: row;justify-content: space-between;align-items: center;">
												<view class="main-box_title">
													{{item.taskName.slice(0, -4)}}
												</view>
												<view v-if="item.taskStatus == 0" class="flex-main"
													style="flex-shrink: 0;padding-left: 15px;">
													<view class="load-box">
														<view class="load-box_line"></view>
													</view>
													<view class="load-title">
														处理中
													</view>
												</view>
												<view class="flex-main" style="flex-shrink: 0;padding-left: 15px;"
													v-if="item.taskStatus == 1">
													<view class="load-title" style="color: red">
														失败
													</view>
												</view>
											</view>
											<view class="line2">{{ item.taskContent}}</view>
										</view>
									</view>
								</view>
							</view>
							<!-- <view class="main-box" v-for="item in lessTaskList" :key="item.taskId" @click="showDetail(item)"
								:style="item.taskStatus == 2 ? '' : 'pointer-events: none;' ">
								<view class="">
									<view class="" style="display: flex;flex-direction: row;justify-content: space-between;align-items: center;">
										<view class="main-box_title">
											{{item.taskName.slice(0, -4)}}
										</view>
										<view v-if="item.taskStatus == 0" class="flex-main" style="flex-shrink: 0;padding-left: 15px;">
											<view class="load-box">
												<view class="load-box_line"></view>
											</view>
											<view class="load-title">
												处理中
											</view>
										</view>
										<view class="flex-main" style="flex-shrink: 0;padding-left: 15px;" v-if="item.taskStatus == 1">
											<view class="load-title" style="color: red">
												失败
											</view>
										</view>
									</view>
									<view class="line2">{{ item.taskContent}}</view>
								</view>
							</view> -->
							<!-- 底部加载状态提示 -->
							<view class="loading-footer">
								<text v-if="lessTaskList?.length==0">没有更多了~</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<FileTools />
		<view>
			<!-- 普通弹窗 -->
			<uni-popup ref="upPopup" background-color="#fff" type='bottom' borderRadius='20px 20px 0 0 '>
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
	</view>
</template>

<script setup>
	import {
		ref,
		reactive,
		onMounted,
		onUnmounted,
		watch
	} from 'vue';
	import {
		onShow,
		onHide,
		onPageScroll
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
		listAiTask
	} from '../../api/index.js';
	import {
		getNewDateArr,
		getLatestTwoData
	} from '@/utils/list.js'
	import imgName from '@/static/image/swiper01.png'
	import FileTools from '@/components/file-tools/index.vue'
	import userPic from '@/static/image/logo.png'
	import {
		strFormatMonth,
		getWeekday
	} from '@/utils/format.js'

	const imgSrc = ref(imgName)
	const upPopup = ref(null)
	const uToastRef = ref(null)
	const lessTaskList = ref([])
	const lessNewTaskList = ref([])
	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const navBarHeight = ref(0);
	const navBarBg = ref('transparent');
	const upTabsPosition = ref('unset');
	const upTabsTop = ref('');
	let navBarBottomY = 0;
	let upTabsTopY = 0;
	const isHomePageActive = ref(false); // 是否在首页

	const gotoRecord = (index) => {
		goLogin()
		if (index == 0) {
			uni.navigateTo({
				url: '/pages/record/index'
			})
		} else {
			uni.navigateTo({
				url: '/pages/upload/index'
			})
		}
	}

	const handleData = (data) => {
		if (data.info == 0) {
			upPopup.value.open()
		} else {
			goLogin()
			uni.navigateTo({
				url: '/pages/record/index'
			})
		}
	};
	
	const closeUpPopup = () => {
		upPopup.value.close()
	}
	
	const goUpRec = () => {
		goLogin()
		uni.navigateTo({
			url: '/pages/upload/index'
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
	
	const getList = async () => {
		const res = await listAiTask({userId: userId.value})
		lessNewTaskList.value = getLatestTwoData(res.data.rows)
	}
	
	const goList = () => {
		uni.switchTab({
			url:'/pages/list/index'
		})
	}
	 
	onPageScroll(async(e) => {
		const scrollTop = e.scrollTop;
		navBarBg.value = scrollTop >= navBarHeight.value - 20 ? '#f5f7fb' : 'transparent'
		const shouldFix = scrollTop + navBarBottomY >= upTabsTopY;
		upTabsPosition.value = shouldFix ? 'fixed' : 'unset';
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
		uni.navigateTo({
			url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
		});
	}
	
	// 检查 taskStatus 并设置定时器
	const intervalId = ref(null); // 让 Vue 追踪 intervalId
	// 监听 lessTaskList，动态管理定时器
	watch(lessTaskList, (newList) => {
		if (!isHomePageActive.value) return; // 只有首页活跃时才触发 watch
		if (newList?.some((item) => item.taskStatus == "0")) {
			if (!intervalId.value) { // 避免重复开启定时器
				intervalId.value = setInterval(() => {
					getList();
				}, 5000);
			}
		} else {
			clearInterval(intervalId.value);
			intervalId.value = null;
		}
	}, { deep: true });
	
	uni.$on('stopHomeWatch', () => {
		isHomePageActive.value = false;
		clearInterval(intervalId.value);
		intervalId.value = null;
	});
	
	onMounted(async() => {
		isHomePageActive.value = true;
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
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
		// getList()
	})
	
	onUnmounted(() => {
		isHomePageActive.value = false;
	});

	// 页面显示时监听事件
	onShow(() => {
		uni.$on('clikTabNum', handleData);
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		isHomePageActive.value = true;
		getList()
	});

	// 页面隐藏时移除监听
	onHide(() => {
		uni.$off('clikTabNum', handleData);
		isHomePageActive.value = false;
	});
</script>

<style>
	.main {
		/* position: relative; */
		/* height: 100vh; */
		/* 铺满整个屏幕高度 */
	}
	
	.user-avatar {
		width: 50px;
		height: 50px;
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
	}

	.main-content {
		position: relative;
		margin-top: -50px;
		background-color: #f5f7fb;
		border-radius: 20px 20px 0 0;
		padding: 20px;
		z-index:2;
		box-sizing: border-box; /* 添加这一行 */
		/* position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		min-height: 68vh;
		margin-top: -50px;
		border-top-left-radius: 20px;
		border-top-right-radius: 20px;
		overflow-y: auto;
		padding: 20px; */
	}

	.tools {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
	}

	.tools-main {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		border-radius: 15px;
		background-color: #4f84ff;
		/* width: calc(50% - 5px); */
	}

	.tools-title {
		color: #fff;
		padding: 10px;
	}

	.title-main {
		font-weight: 700;
		padding-top: 10px;
		font-size: 19px;
	}

	.title-detail {
		font-size: 12px;
		padding: 10px 0;
		line-height: 1.5;
	}

	.tools-img {
		width: 45px;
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
		border: 1px solid #f5f7fb;
		background-color: #fff;
		padding: 8px;
		display: flex;
		flex-direction: row;
		align-items: center;
		font-size: 12px;
		border-radius: 5px;
	}
</style>