<template>
	<view class="main">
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
				<view class="up-tabs-container" style="width: auto;display: flex;flex-direction: row;justify-content: space-between;align-items: center;">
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
					<view class="content-main">
						<view class="main-list">
							<view class="main-box" v-for="item in aiTaskList" :key="item.taskId" @click="showDetail(item)"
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
									<!-- <view class="main-box_bottom">
										<uni-icons type="mic" size="25" color="#404040"></uni-icons>
									</view> -->
								</view>
							</view>
							<!-- 底部加载状态提示 -->
							<view class="loading-footer">
								<text v-if="noMore">没有更多了~</text>
								<text v-else-if="loading">加载中...</text>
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
							<uni-icons type="download" size="28" color="#363636"></uni-icons>
						</view>
						<view class="upPopup-tool_content">
							<view class="">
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
		onMounted
	} from 'vue';
	import {
		onShow,
		onHide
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
	import imgName from '@/static/image/swiper01.png'
	import FileTools from '@/components/file-tools/index.vue'

	const imgSrc = ref(imgName)
	const upPopup = ref(null)
	const uToastRef = ref(null)
	const aiTaskList = ref([])
	const userStore = useAuthStore();
	const userId = ref(userStore.userId);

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
		const res = await listAiTask({pageNum: 1,pageSize: 8,userId: userId.value})
		aiTaskList.value = res.data.rows
	}
	
	const goList = () => {
		uni.switchTab({
			url:'/pages/list/index'
		})
	}

	onMounted(() => {
		getList()
	})

	// 页面显示时监听事件
	onShow(() => {
		uni.$on('clikTabNum', handleData);
	});

	// 页面隐藏时移除监听
	onHide(() => {
		uni.$off('clikTabNum', handleData);
	});
</script>

<style>
	.main {
		/* position: relative; */
		/* height: 100vh; */
		/* 铺满整个屏幕高度 */
	}

	.main-content {
		position: relative;
		margin-top: -50px;
		background-color: #f5f7fb;
		border-radius: 20px 20px 0 0;
		padding: 20px;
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
		width: 43px;
		height: 43px;
		display: grid;
		place-items: center;
	}

	.upPopup-tool_content {
		line-height: 1.5;
		margin-left: 20px;
	}

	.upPopup-tool_content__small {
		font-size: 13px;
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