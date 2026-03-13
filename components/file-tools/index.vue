<template>
	<view class="fileToolBox">
		<view class="goUpBox mainBox" @click="clikTab(0)">
			<uni-icons type="plusempty" size="18" color="#363636"></uni-icons>
			<view class="toolText">更多</view>
		</view>
		<view class="goRecBox mainBox" @click="clikTab(1)">
			<uni-icons type="mic-filled" size="22" color="#ffffff"></uni-icons>
			<view class="toolText">录音</view>
		</view>
	</view>
</template>

<script setup>
	const clikTab = (val) => {
		uni.$emit('clikTabNum', {
			info: val
		});
	}
</script>

<style>
	.fileToolBox {
		position: fixed;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: row;
		gap: 10px;
		background-color: transparent;
		z-index: 99;
		font-size: 13px;
		padding: 0;
	}

	.mainBox {
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		padding: 10px 15px;
		border-radius: 30px;
		white-space: nowrap;
		box-shadow: 0 10px 24px rgba(31, 35, 41, 0.10);
		border: 1px solid rgba(31, 35, 41, 0.08);
	}

	.toolText {
		margin-left: 4px;
	}

	.goUpBox {
		color: #363636;
		background-color: #ffffff;
	}

	.goRecBox {
		background: linear-gradient(135deg, #245bff 0%, #6a8cff 58%, #8bb2ff 100%);
		border: 0;
		color: #ffffff;
	}
</style>