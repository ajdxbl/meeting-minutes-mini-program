<template>
  <view class="container">
    <web-view :src="htmlUrl" :style="{ height: '100vh', width: '100%' }"></web-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onReady, onLoad } from '@dcloudio/uni-app' // 新增引入

// 假设你需要传递一个参数，设置 URL 参数
let htmlUrl = ref('https://www.zxsl.zxmap.cn/jsMind');
// let htmlUrl = ref('https://witutu.github.io/mindMap');
const mindData=ref()
const taskId = ref(null)

onLoad((options) => {
	// 从路由参数获取 taskId
	if (options.mindData) {
		// mindData.value = JSON.parse(options.mindData)
		taskId.value = options.mindData
	}
})

onMounted(async ()=>{
	// if(!mindData.value) return
	// htmlUrl.value = `${htmlUrl.value}?data=${encodeURIComponent(encodeURIComponent(JSON.stringify(mindData.value)))}`;
	// console.log('公司的方式', htmlUrl.value);
	if(!taskId.value) return
	htmlUrl.value = `${htmlUrl.value}?data=${taskId.value}`;
	console.log('公司的方式', htmlUrl.value);
});
</script>

<style>
.container {
	width: 100%;
	height: 100vh;
}
</style>
