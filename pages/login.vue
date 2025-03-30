<template>
	<view>
		<view class="img-a">
		</view>
		<view class="login-view" style="">
			<view class="t-login">
				<u-icon name="arrow-left" color="#000000" custom-style="margin-left:-20px;margin-top:-20px" @click="goBack"></u-icon>
				<view class="t-b-wx">
					您好，
					<br />
					欢迎来到 中兴测绘
				</view>
				<button open-type="getPhoneNumber" @getphonenumber="wxGetPhone">授权登录</button>
				<view style="text-align: center;margin-top: 30rpx;">
					<view class="text-gray">授权信息仅用于小程序登录</view>
					<view class="text-gray">头像和昵称仅用于测试数功能展示</view>
				</view>
			</view>
		</view>
	</view>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { updateClientId } from '@/api/user.js';
import { useAuthStore } from '@/store/index';

const authStore = useAuthStore();

// 获取微信手机号并登录
const wxGetPhone = (e) => {
    uni.login({
        provider: 'weixin',
        success: (res) => {
            if (!e.detail.code) {
                uni.showToast({
                    title: '获取手机号失败',
                    icon: 'none'
                });
                return;
            }
            authStore.wxLogind(e.detail.code, res.code);
        },
    });
};


// 返回上一个页面
const goBack = () => {
    uni.switchTab({
        url: '/pages/index/index'
    });
};

// 页面加载完成后执行
onMounted(() => {
});
</script>
<style>
.txt {
	font-size: 32rpx;
	font-weight: bold;
	color: #333333;
}
.img-a {
	width: 100%;
	height: 550rpx;
	background-image: url("https://www.zxsl.zxmap.cn/zxch-app/2023/07/21/9f53ed66a4d343e4b727c5f05d165129.jpg");
	background-size: 100%;
}
.reg {
	font-size: 28rpx;
	color: #fff;
	height: 90rpx;
	line-height: 90rpx;
	border-radius: 50rpx;
	font-weight: bold;
	background: #f5f6fa;
	color: #000000;
	text-align: center;
	margin-top: 30rpx;
}

.login-view {
	width: 100%;
	position: relative;
	margin-top: -120rpx;
	background-color: #ffffff;
	border-radius: 8% 8% 0% 0;
}

.t-login {
	width: 600rpx;
	margin: 0 auto;
	font-size: 28rpx;
	padding-top: 80rpx;
}

.t-login button {
	font-size: 28rpx;
	background: #2796f2;
	color: #fff;
	height: 90rpx;
	line-height: 90rpx;
	border-radius: 50rpx;
	font-weight: bold;
}

.t-login input {
	height: 90rpx;
	line-height: 90rpx;
	margin-bottom: 50rpx;
	border-bottom: 1px solid #e9e9e9;
	font-size: 28rpx;
}

.t-login .t-a {
	position: relative;
}

.t-b {
	text-align: left;
	font-size: 42rpx;
	color: #ffffff;
	padding: 130rpx 0 0 70rpx;
	font-weight: bold;
	line-height: 70rpx;
}

.t-b-wx{
	text-align: left;
	font-size: 42rpx;
	color: #222222;
	padding: 30rpx 0 30rpx 70rpx;
	font-weight: bold;
	line-height: 70rpx;
}

.t-login .t-c {
	position: absolute;
	right: 22rpx;
	top: 22rpx;
	background: #5677fc;
	color: #fff;
	font-size: 24rpx;
	border-radius: 50rpx;
	height: 50rpx;
	line-height: 50rpx;
	padding: 0 25rpx;
}

.t-login .t-d {
	text-align: center;
	color: #999;
	margin: 80rpx 0;
}

.t-login .t-e {
	text-align: center;
	width: 250rpx;
	margin: 80rpx auto 0;
}

.t-login .t-g {
	float: left;
	width: 50%;
}

.t-login .t-e image {
	width: 50rpx;
	height: 50rpx;
}

.t-login .t-f {
	text-align: center;
	margin: 150rpx 0 0 0;
	color: #666;
}

.t-login .t-f text {
	margin-left: 20rpx;
	color: #aaaaaa;
	font-size: 27rpx;
}

.t-login .uni-input-placeholder {
	color: #aeaeae;
}

.cl {
	zoom: 1;
}

.cl:after {
	clear: both;
	display: block;
	visibility: hidden;
	height: 0;
	content: '\20';
}

.agreement {
	display: flex;
	flex-direction: row;
	/* justify-content: center; */
	align-items: center;
	font-size: 30rpx;
	/* margin-top: 10rpx; */
	margin-bottom: 80rpx;
	color: #909399;
	text-align: center;
	height: 40rpx;
	line-height: 40rpx;
}
</style>