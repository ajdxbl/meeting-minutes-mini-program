<template>
	<view>
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<!-- 用户头像 -->
			<view class="user-avatar">
				<up-icon class="user-avatar_img" size="20" :bold="true" name="close"  @click="goBack"></up-icon>
			</view>
			<view class="nav-title">{{taskName}}</view>
		</view>
		<view class="page-content">
			<view class="content_detail">
				<up-tabs
				class="up-tabs_detail"
				:list="list1" 
				:activeStyle="{
					color: '#303133',
					fontWeight: 'bold',
					transform: 'scale(1.05)'
				}"
				:inactiveStyle="{
					color: '#606266',
					fontWeight: 'bold',
					transform: 'scale(1)'
				}" 
				@click="click"></up-tabs>
				
				<view v-if="showResult" class="detail_text" ref="detailTextRef">
					<up-textarea v-model="resText" :disabled="true" placeholder="展示结果" border="bottom" :height="textareaHeight" :maxlength="-1"></up-textarea>
				</view>
				
				<view v-else class="detail_MindMap">
					<!-- <MindMap ref="mindMapRef" /> -->
					<!-- <web-view :src="webViewUrl"></web-view> -->
					<iframe
						:src="webViewUrl" 
						frameborder="0" 
						style="width: 100%; height: 600px;"
					></iframe>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, getCurrentInstance, onMounted, onUnmounted, reactive } from 'vue';
	import { useAuthStore } from '@/store/index.js';
	import { listAiTask, getAiTask, getMindMap } from '../../api/index.js';
	import { onReady, onLoad } from '@dcloudio/uni-app' // 新增引入
	import MindMap from '@/components/MindMap/index.vue';
	
	const navBarHeight = ref(0);
	const userStore = useAuthStore();
	const taskId = ref('') // 创建响应式变量
	const taskName = ref('')
	const resText = ref('仅嗯嗯两个简单表述，信息过少，没有具体会议相关内容。请你提供实际的会议录音转文字内容、会议主题等相关信息，以便我提炼关键信息、形成会议纪要。 asdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdf')
	// 创建响应式数据  
	const list1 = reactive([  
	    { name: '结果' },  
	    { name: '思维导图' }
	]);
	const showResult = ref(false)
	const detailTextRef = ref(null)
	const textareaHeight = ref(0)
	const tabsHeight = ref(0)
	const webViewUrl = ref("/static/mindmap/mindmap.html"); // 部署到服务器后换成线上地址
	// const webViewUrl = ref("/static/mindmap/mindmap.html"); // 部署到服务器后换成线上地址
	
	const mindData = ref();
	
// 	const mindData = ref({
//     "data": {
//         "text": "会议内容信息过少"
//     },
//     "children": [
//         {
//             "data": {
//                 "text": "仅“嗯嗯”表述，无具体会议相关内容"
//             },
//             "children": []
//         },
//         {
//             "data": {
//                 "text": "需提供会议录音转文字内容、会议主题等信息"
//             },
//             "children": []
//         }
//     ]
// });
	const showMindMap = ref(true);
	const mindMapRef = ref(null);
	
	onLoad((options) => {
		// 从路由参数获取 taskId
		if (options.taskId) {
			taskId.value = options.taskId
			taskName.value = options.taskName
			loadTaskDetail(taskId.value)
			// 这里可调用获取详情的接口
		}
		console.log(11111111111);
		webViewUrl.value = '/static/mindmap/mindmap.html'
		// mindMapRef.value.updateMindMap(mindData.value);
	})
	
	const goBack = () => {
		uni.navigateTo({
		    url: '/pages/list/index'
		});
		closeMindBox()
	}
	
	// 获取详情方法示例
	const loadTaskDetail = async (id) => {
		console.log('开始加载任务详情，ID:', id)
		// await getDetail(id)
		// await viewMindMap(id)
	}
	
	// 定义方法  
	const click = (item) => {  
		console.log(3333333333);
		if(item.index===0){
			showResult.value = true
		}else{
			showResult.value = false
		}
	}

	/** 获取详情信息 */
	const getDetail = (id) => {
		getAiTask(id).then((res) => {
			if (res.code == 200) {
				resText.value = res.data.taskContent;
			} else {
				proxy.$modal.msgError(res.msg);
			}
		});
	};


	/** 展示思维导图 */
	const viewMindMap = (val) => {
		showMindMap.value = true;
		getMindMap(val.taskId).then((res) => {
			if (res.code == 200) {
				mindData.value = JSON.parse(res.msg);
				// mindMapRef.value.updateMindMap(mindData.value);
			} else {
				proxy.$modal.msgError(res.msg);
			}
		});
	};

	const closeMindBox = () => {
		// mindMapRef.value.destroyMindMap();
		showMindMap.value = false;
		mindData.value = null;
	};
	
	onReady(() => {
		// 获取系统窗口高度
		const systemInfo = uni.getSystemInfoSync()
		// 获取 tabs 组件高度
		uni.createSelectorQuery()
		.select('.up-tabs_detail')
		.boundingClientRect(rect => {
			tabsHeight.value = rect.height
			// 计算文本域高度
			textareaHeight.value = systemInfo.windowHeight 
			- navBarHeight.value*2
			- tabsHeight.value 
			- 20 // 安全边距
		})
		.exec()

		// 监听窗口变化
		uni.onWindowResize(() => {
		const newSystemInfo = uni.getSystemInfoSync()
		textareaHeight.value = newSystemInfo.windowHeight 
			- navBarHeight.value*2
			- tabsHeight.value 
			- 20
		})
	})
	
	onMounted(async ()=>{
		try {
		    const res = await uni.getSystemInfo();
		    // 获取状态栏高度（刘海高度）
		    const statusBarHeight = res.statusBarHeight;
		    // 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
		    const defaultNavBarHeight = res.platform === 'ios' ? 44 : 48;
		    // 计算自定义导航栏的高度
		    navBarHeight.value = statusBarHeight + defaultNavBarHeight;
		} catch (error) {
		    console.error('获取设备信息失败:', error);
		}
	});
</script>

<style>
	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #FFFFFF;
		/* border-bottom: 1px solid #EEEEEE; */
	}
	
	.nav-title {
		font-size: 19px;
		font-weight: bold;
		text-align: center;
		position: absolute;
		bottom: 10px;
		width: 30%;
		overflow: hidden;
		text-overflow: ellipsis;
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
	
	.content_detail {
		padding: 20px 10px;
	}
	
	.detail_text {
	  flex: 1; /* 自动填充剩余空间 */
	  min-height: 100px; /* 设置最小高度 */
	}
	::v-deep .u-textarea--disabled {
		background-color: #fff !important;
	}
</style>