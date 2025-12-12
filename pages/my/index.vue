<template>
	<view class="my-main">
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<view class="my-top">
				个人中心
			</view>
		</view>
		<view class="page-content">
			<view class="my-user flex-between-mian" @click="goLogin(0)">
				<view class="flex-between-mian">
					<view class="user-avatar">
						<image :src="userPic" mode="aspectFit"></image>
					</view>
					<view class="text-line marlf10" v-if="getToken()">
						<view class="user-mian">{{userName}}</view>
						<view class="user-team" v-if="currentTeamName">
							<uni-icons type="flag-filled" size="12" color="#909399"></uni-icons>
							<text>{{ currentTeamName }}</text>
						</view>
						<view class="user-team" v-else>
							<uni-icons type="person" size="12" color="#909399"></uni-icons>
							<text>个人空间</text>
						</view>
					</view>
					<view class="text-line marlf10" v-else>
						<view class="user-mian">
							未登录
						</view>
						<view class="user-info">
							登录会议速记宝，体验更多功能
						</view>
					</view>
				</view>
				<view v-show="!getToken()" class="show-login" @click="goLogin()">
					立即登录
				</view>
			</view>
			<view class="my-tools">
				<view class="" style="font-size: 18px;padding-bottom: 20px;">
					我的工具
				</view>
				<view class="tools-container">
					<view class="item" @click="goTeam" v-show="getToken()">
						<uni-icons type="person-filled" size="23" color="#000"></uni-icons>
						<view class="item-text">
							团队
						</view>
					</view>
					<view class="item" @click="goLogin(1)">
						<uni-icons custom-prefix="iconfont" type="icon-yijianfankui2" size="23"
							color="#000"></uni-icons>
						<view class="item-text">
							意见反馈
						</view>
					</view>
					<button open-type="contact" class="item item-btn" v-show="getToken()">
						<uni-icons custom-prefix="iconfont" type="icon-lianxikefu" size="23"
							color="#000"></uni-icons>
						<view class="item-text">
							联系客服
						</view>
					</button>
					<view class="item" v-show="getToken()"  @click="loginOut">
						<uni-icons custom-prefix="iconfont" type="icon-tuichudenglu" size="23"
							color="#000"></uni-icons>
						<view class="item-text">
							退出登录
						</view>
					</view>
				</view>
			</view>
		</view>
		<view>
			<uni-popup ref="logoutDialog" type="dialog">
				<uni-popup-dialog type="info" cancelText="取消" confirmText="确定" title="退出登录" content="是否确认退出登录?"
					@confirm="logoutConfirm" @close="logoutClose"></uni-popup-dialog>
			</uni-popup>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from 'vue'
	import {
		getToken,
		saveToken,
		removeToken
	} from '@/utils/auth';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		onShow,
		onReady,
		onHide
	} from '@dcloudio/uni-app'
	import userPic from '@/static/image/logo1.png'
	import { getCurrentTeamId } from '@/utils/team.js'
	import { getMyTeams } from '@/api/team.js'

	const navBarHeight = ref(0);
	const userStore = useAuthStore();
	const userInfo = ref(null)
	const userName = ref(null)
	const logoutDialog = ref(null)
	const currentTeamName = ref('')  // 当前团队名称
	
	const goLogin = (val) => {
		if(!getToken()){
			uni.redirectTo({
				url:'/pages/login'
			})
			return
		}
		if(val == 1) {
			console.log(222222222222);
			uni.navigateTo({
				url:'/pages/my/opinion'
			})
		}
	}
	
	const loginOut = () => {
		logoutDialog.value.open()
	}
	
	const logoutConfirm = async () => {
		await userStore.logout()
		await uni.redirectTo({
			url:'/pages/login'
		})
	}
	
	const logoutClose = () => {
		logoutDialog.value.close()
	}
	
	const goTeam = () => {
		if(!getToken()){
			uni.redirectTo({
				url:'/pages/login'
			})
			return
		}
		uni.navigateTo({
			url:'/pages/my/team'
		})
	}
	
	// 加载当前团队信息
	const loadCurrentTeam = async () => {
		if (!getToken()) {
			currentTeamName.value = ''
			return
		}
		
		const teamId = getCurrentTeamId()
		if (!teamId) {
			// 当前在个人空间
			currentTeamName.value = ''
			return
		}
		currentTeamName.value = uni.getStorageSync('myTeams').teamName
		// try {
		// 	const res = await getMyTeams()
		// 	if (res.data.code === 200) {
		// 		const data = res.data.data
		// 		// 合并所有团队
		// 		const allTeams = [
		// 			...(data.ownedTeams || []),
		// 			...(data.joinedTeams || [])
		// 		]
		// 		// 查找当前团队
		// 		const currentTeam = allTeams.find(team => team.teamId === teamId)
		// 		if (currentTeam) {
		// 			currentTeamName.value = currentTeam.teamName
		// 		} else {
		// 			// 团队不存在，可能已被删除或移除
		// 			currentTeamName.value = ''
		// 			uni.removeStorageSync('myTeams')
		// 		}
		// 	}
		// } catch (error) {
		// 	console.error('加载团队信息失败:', error)
		// 	currentTeamName.value = ''
		// }
	}

	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		try {
			const res = await uni.getSystemInfo();
			// 获取状态栏高度（刘海高度）
			const statusBarHeight = res.statusBarHeight;
			// 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
			const defaultNavBarHeight = res.platform === 'ios' ? 54 : 58;
			// 计算自定义导航栏的高度
			navBarHeight.value = statusBarHeight + defaultNavBarHeight;
		} catch (error) {
			console.error('获取设备信息失败:', error);
		}
		setTimeout(()=>{
			if(getToken()){
				userInfo.value = uni.getStorageSync('loginInfo').user
				userName.value = userInfo.value.userName
				// 加载当前团队信息
				loadCurrentTeam()
			}
		},500)
	});
	
	onShow(()=>{
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		// 刷新团队信息（从团队页面返回时可能切换了团队）
		if(getToken()){
			loadCurrentTeam()
		}
	})
</script>

<style>
	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		background-color: #f5f7fb;
		/* border-bottom: 1px solid #EEEEEE; */
	}
	
	.my-top {
		position: absolute;
		bottom: 10%;
		margin-left: 20px;
		font-size: 20px;
		font-weight: 700;
	}
	
	.page-content {
		flex: 1;
		padding: 10px 20px;
	}
	
	.my-user {
		padding-top: 8%;
	}
	
	.user-avatar {
		width: 50px;
		height: 50px;
		border-radius: 50%;
		overflow: hidden;
	}
	
	.user-avatar image {
		width: 100%;
		height: 100%;
	}
	
	.user-mian {
		font-size: 20px;
		font-weight: 700;
	}
	
	.user-info {
		font-size: 13px;
		color: #565f7f;
		margin-top: 5px;
	}
	
	.user-team {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 13px;
		color: #909399;
		margin-top: 6px;
	}
	
	.user-team text {
		color: #909399;
	}
	
	.show-login {
		padding: 5px 10px;
		color: #fff;
		background-color: #2979ff;
		border-radius: 40px;
		flex-shrink: 0;
		font-size: 13px;
	}
	
	.my-tools {
		border-radius: 20px;
		background-color: #fff;
		padding: 20px;
		margin-top: 20px;
	}
	
	.tools-container {
		display: grid;
		grid-template-columns: repeat(3, 1fr); /* 3 等分列 */
		gap: 10px;             /* 可选：间距 */
		padding-top: 10px;
	}
	
	.item {
		text-align: center;
    margin-bottom: 20px;
	}
	
	.item-text {
		line-height: 2;
		font-size: 13px;
	}
	
	.item-btn {
		border-radius: unset;
		background-color: transparent;
		-webkit-tap-highlight-color: transparent;
		color: #000;
		cursor: pointer;
		display: block;
		font-size: 18px;
		line-height: unset;
		margin-left: unset;
		margin-right: unset;
		overflow: hidden;
		border: unset;
		box-sizing: unset;
		padding-left: unset;
		padding-right: unset;
	}
	
	.item-btn::after {
		border: unset;
		border-radius: unset;
		box-sizing: unset;
	}
	
</style>