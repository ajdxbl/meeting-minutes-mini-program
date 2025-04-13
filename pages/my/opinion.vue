<template>
	<view class="" style="position: relative;padding: 20px;">
		<view class="opinion-main" style="font-size: 30px;">
			Hello
		</view>
		<view class="opinion-main" style="font-size: 18px;">
			有什么好的建议可以分享下哦~
		</view>
		<view class="opinion-content">
			<textarea placeholder="请输入您的宝贵建议" :maxlength="-1"></textarea>
			<view class="example-body opinion-main">
				<uni-file-picker limit="3" title="最多选择3张图片"></uni-file-picker>
			</view>
		</view>
		
		<view class="opinion-bottom">
			<button class="opinion-btn" @click="uploadFile">发送反馈</button>
		</view>
	</view>
</template>

<script setup>
</script>

<style>
	.opinion-main {
		padding: 10px 0;
	}
	
	.opinion-content {
		border-radius: 20px;
		background-color: #fff;
		border: 1px solid #f5f7fb;
		padding: 20px;
	}
	
	.opinion-bottom {
		margin-top: 80px;
	}
	
	.opinion-btn {
		border-radius: 20px;
		background-color: #007aff;
		color: #fff;
	}
</style>