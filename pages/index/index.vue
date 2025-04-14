<template>
	<view> <!-- 最外层最好是有唯一个view，否则可能会出现各种莫名其妙的bug -->
		<!-- 自定义导航栏 -->
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<!-- 用户头像 -->
			<!-- <view class="user-avatar">
				<image :src="userAvatarUrl" mode="aspectFit"></image>
			</view> -->
			<!-- 导航栏标题（可选） -->
			<view class="nav-title">会议总结助手</view>
		</view>
		<view class="page-content">
			<!-- 跳转页面 -->
			<view class="">
				<view class="" style="padding: 20px;color: #5c5a65;font-size: 17px;font-weight: 700;">
					<!-- <view class="" style="color: #000;font-size: 18px;">
						任务列表
					</view> -->
					<view class="" @click="gotoTaskPage"
						style="display: flex;flex-direction: row;justify-content: flex-end;">
						任务列表
						<up-icon name="arrow-right-double" color="#007aff" size="17" :bold="true"></up-icon>
					</view>
				</view>
			</view>
			<view class="" v-if="!recordStore.isRecording"
				style="display: flex;flex-direction: column;align-items: center;margin-top: 20px;">
				<view
					style="width: 150px;height: 150px;border-radius: 20px;overflow: hidden;display: block;border: 1px solid #f5f5f5;">
					<image :src="indexUrl" mode="aspectFit" style="width: 100%;height: 100%;"></image>
				</view>
				<view class="" style="margin-top: 40px;font-family: '黑体';">
					会议总结助手欢迎您的到来！！！
				</view>
				<view class="main-box_index" :style="{display:showPlayer?'':'none'}">
					<view class="" style="font-weight: 700;">
						{{recordStore.upName?.slice(0,-4)}}
					</view>
					<view class="">
						<Player ref="player" :reclog="reclog" />
					</view>
				</view>
			</view>
			<!-- 可视化绘制 --> <!-- 可视化波形，只需创建需要用到的canvas就行，canvas需要指定宽高（下面style里指定了300*100） -->
			<!-- <view v-if="recIng" style="margin-top: 20px;"> -->
			<view v-show="recordStore.isRecording" style="margin-top: 20px;">
				<view style="height:15vh;width:100vw;display: flex;justify-content: center;align-items: center;">
					<view style="font-size: 50px;color: #313131;">{{recpowert}}</view>
				</view>
				<view class="recwave">
					<canvas canvas-id="recwave" id="recwave" type="2d" class="recwave-WaveView"
						style="width: 100vw;height: 100px;"></canvas>
				</view>
			</view>
			<!-- 控制按钮 -->
			<view class="page-content_main">
				<view class="third-block">
					<view class="circle-body" style="background-color: #f5f6ff">
						<uni-file-picker :auto-upload="false" />
						<uni-icons custom-prefix="iconfont" type="icon-shangchuan" size="30" color="#007aff"
							@click="uploadFile"></uni-icons>
						<!-- <uni-icons custom-prefix="iconfont" type="icon-shangchuan" size="30" color="#007aff"
							@click="uploadFile"></uni-icons> -->
					</view>
				</view>
				<view class="third-block">
					<uni-icons v-if="!recordStore.isRecording" custom-prefix="iconfont" type="icon-luyin1" size="60"
						color="#007aff" @click="recStart"></uni-icons>
					<uni-icons v-else custom-prefix="iconfont" type="icon-tingzhiluyin3" size="60" color="#007aff"
						@click="recStop"></uni-icons>
					<!-- 					<uni-icons v-if="!recordStore.isRecording" custom-prefix="iconfont" type="icon-luyin" size="50"
						color="#007aff" @click="recStart"></uni-icons>
					<uni-icons v-else custom-prefix="iconfont" type="icon-tingzhiluyin2" size="60" color="#007aff"
						@click="recStop"></uni-icons> -->
				</view>
				<view class="third-block">
					<view class="circle-body" style="background-color: #f5f6ff" v-show="recordStore.isRecording">
						<up-icon v-if="!recordStore.isPaused" name="pause" color="#007aff" size="30"
							@click="recPause"></up-icon>
						<up-icon v-else name="play-right-fill" color="#007aff" size="30" @click="recResume"></up-icon>
					</view>
				</view>
			</view>
		</view>
		<up-toast ref="uToastRef"></up-toast>
		<view>
			<!-- 提示信息弹窗 -->
			<uni-popup ref="message" type="message">
				<uni-popup-message type="warn" :message="messageText" :duration="5000"  :style="{ marginTop: navBarHeight + 10 + 'px' }"></uni-popup-message>
			</uni-popup>
		</view>
	</view>
</template>

<script setup>
	import Player from './palyer.vue'; //手撸的一个跨平台播放器


	/** 先引入Recorder （ 需先 npm install recorder-core ）**/
	import Recorder from 'recorder-core';

	/** H5、小程序环境中：引入需要的格式编码器、可视化插件，App环境中在renderjs中引入 **/
	// #ifdef H5 || MP-WEIXIN
	//按需引入需要的录音格式编码器，用不到的不需要引入，减少程序体积；H5、renderjs中可以把编码器放到static文件夹里面用动态创建script来引入，免得这些文件太大
	import 'recorder-core/src/engine/mp3.js'
	import 'recorder-core/src/engine/mp3-engine.js'
	import 'recorder-core/src/engine/wav.js'

	//可选引入可视化插件
	import 'recorder-core/src/extensions/waveview.js'
	// #endif

	/** 引入RecordApp **/
	import RecordApp from 'recorder-core/src/app-support/app.js'
	//【所有平台必须引入】uni-app支持文件
	import '../../uni_modules/Recorder-UniCore/app-uni-support.js'

	// #ifdef MP-WEIXIN
	//可选引入微信小程序支持文件
	import 'recorder-core/src/app-support/app-miniProgram-wx-support.js'
	// #endif


	import {
		ref,
		getCurrentInstance,
		onMounted,
		onUnmounted,
		watch,
		nextTick
	} from 'vue';
	import {
		onShow,
		onReady
	} from '@dcloudio/uni-app'
	import pic from '@/static/logo.png'
	import indexPic from '@/static/indexPic.png'
	import {
		sendMessageContent,
		listAiTask
	} from '../../api/index.js';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		getToken,
		saveToken,
		removeToken
	} from '@/utils/auth';
	import {
		recReq,
		startRecordingWithVisualization,
		reconnectWaveView,
		drawCanvas,
		stopRecording,
		pauseRecording,
		resumeRecording,
		getRecorder,
		isRecording,
		getWaveView,
		getABufData,
		getRecpowert,
		getPowerLevel,
		getSampleRate
	} from '@/utils/globalRecorder';
	import {
		useRecordingStore
	} from '@/store/useRecordingStore.js'
	import {
		strFormatMonthTime
	} from '@/utils/format.js'

	const recorderManager = uni.getRecorderManager();
	const recordStore = useRecordingStore();

	const appUseH5Rec = ref(false);
	const recpowerx = ref(0);
	const recpowert = ref("");
	const reclogs = ref([]);
	const uToastRef = ref(null)
	const showAiTaskList = ref(false)

	var vue3This = getCurrentInstance().proxy; //必须定义到最外面，getCurrentInstance得到的就是当前实例this

	// 自定义导航栏的高度
	const navBarHeight = ref(0);
	const userAvatarUrl = ref(pic)
	const indexUrl = ref(indexPic)
	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const lessTaskList = ref([])
	const stillUp = ref('0')
	const isHomePageActive = ref(false); // 是否在首页
	let durationTimer = null;
	const tempShareFilePath = ref(null)
	const upName = ref(null)
	const showPlayer = ref(false)
	const messageText = ref('我们为了保护用户隐私，不后台存储用户录音，建议保存至文件助手，不然丢失!!!')
	const message = ref(null)
	const isUpFileIng = ref(false)
	
	onMounted(async () => {
		isHomePageActive.value = true;
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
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
		if (!getToken()) return
		vue3This.isMounted = true;
		RecordApp.UniPageOnShow(vue3This); //onShow可能比mounted先执行，页面准备好了时再执行一次
		if (!recordStore.isRecording) {
			nextTick(() => {
				setTimeout(() => {
					recReq();
				}, 500); // 适当延迟，确保 Canvas 加载完成
			});
		}
		// console.log('index页面：', recordStore.isRecording, '还有你呢：', recordStore.isPaused);
		// await getList()
	});
	onUnmounted(() => {
		RecordApp.Stop(); //清理资源，如果打开了录音没有关闭，这里将会进行关闭
		isHomePageActive.value = false;
		// if (intervalId.value) {
		// 	clearInterval(intervalId.value);
		// 	intervalId.value = null;
		// }
	});
	onShow(() => {
		reclog("onShow");
		if (vue3This.isMounted) RecordApp.UniPageOnShow(vue3This); //onShow可能比mounted先执行，页面可能还未准备好
		// setTimeout(() => {
			drawCanvas(vue3This, (view) => {
				if (recordStore.isRecording && !recordStore.isPaused) {
					nextTick(() => {
						// 如果录音状态是进行中
						reconnectWaveView(vue3This, (buffers, powerLevel, duration,
							sampleRate, newBufferIdx,
							asyncEnd) => {
							recpowert.value = formatTime(duration, 1);
							recordStore.duration = duration
							console.log("Processing buffers");
						});
					});
				} else if (recordStore.isRecording && recordStore.isPaused) {
					nextTick(() => {
						recpowert.value = getRecpowert();
						const buffers = getABufData();
						const powerLevel = getPowerLevel() ? getPowerLevel() : 1;
						const sampleRate = getSampleRate() ? getSampleRate() : 16000;
						console.log('波形希纳是1111111', view);
						console.log('波形希纳是1111111', buffers);
						console.log('波形希纳是1111111', powerLevel);
						console.log('波形希纳是1111111', sampleRate);
						if (view && buffers && buffers.length > 0 && powerLevel &&
							sampleRate) {
							console.log('显示波形：', view);
							view.input(buffers[buffers.length - 1], powerLevel,
								sampleRate);
						} else {
							console.error('无法恢复波形显示，数据不完整');
							recordStore.isRecording = false;
							recordStore.isPaused = false;
							uToastRef.value.show({
								type: 'error',
								message: '录音失败，请重新录音',
								title: '录音失败，请重新录音'
							});
						}
					});
				}
			})
		// }, 500)
	});

	// 检查 taskStatus 并设置定时器
	// const intervalId = ref(null); // 让 Vue 追踪 intervalId
	// // 监听 aiTaskList，动态管理定时器
	// watch(lessTaskList, (newList) => {
	// 	if (!isHomePageActive.value) return; // 只有首页活跃时才触发 watch
	// 	if (newList.some((item) => item.taskStatus == "0")) {
	// 		if (!intervalId.value) { // 避免重复开启定时器
	// 			intervalId.value = setInterval(() => {
	// 				getList();
	// 			}, 5000);
	// 		}
	// 	} else {
	// 		clearInterval(intervalId.value);
	// 		intervalId.value = null;
	// 	}
	// }, { deep: true });

	// uni.$on('stopHomeWatch', () => {
	//   isHomePageActive.value = false;
	//   clearInterval(intervalId.value);
	//   intervalId.value = null;
	// });

	const gotoTaskPage = () => {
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
			url: '/pages/list/index'
		});
	}

	const getList = async () => {
		const res = await listAiTask({
			pageNum: 1,
			pageSize: 2,
			userId: userId.value
		})
		lessTaskList.value = res.data.rows
		if (lessTaskList.value.length == 0) {
			showAiTaskList.value = false
		} else {
			showAiTaskList.value = true
		}
	}

	const showDetail = (val) => {
		uni.navigateTo({
			url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
		});
	}

	const uploadFile = () => {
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
		if(recordStore.isRecording){
			message.value.open()
			messageText.value = '正在录音中，请稍后上传文件'
			return
		}
		vue3This.$refs.player?.setPlayBytes(null);
		showPlayer.value = false
		recordStore.upName = null
		wx.chooseMessageFile({
			count: 1, //限制选择的文件数量
			type: 'all', //非图片和视频的文件,不选默认为all
			success(res) {
				const tempFilePaths = res.tempFiles
				// 获取文件路径
				const filePath = tempFilePaths[0].path;
				const fileName = tempFilePaths[0].name
				// 获取文件扩展名
				const fileExtension = filePath.split('.').pop().toLowerCase();
				// 判断是否为 .wav 文件
				if (fileExtension === 'wav') {
					uni.showLoading({
						title: "上传录音文件中"
					});
					stillUp.value = '1'
					isUpFileIng.value = true
					upLoadVedioFile(filePath, fileName, true);
				} else {
					wx.showToast({
						title: '请选择 .wav 格式的文件',
						icon: 'none',
						duration: 2000
					});
					isUpFileIng.value = false
				}
			}
		})
	}

	var appUseH5RecClick = () => {
		appUseH5Rec.value = !appUseH5Rec.value;
		RecordApp.Current = null;
		reclog('切换了appUseH5Rec=' + appUseH5Rec.value + '，重新请求录音权限后生效', "#f60");
	};
	var currentKeyTag = () => {
		if (!RecordApp.Current) return "[?]";
		// #ifdef APP
		var tag2 = "Renderjs+H5";
		if (RecordApp.UniNativeUtsPlugin) {
			tag2 = RecordApp.UniNativeUtsPlugin.nativePlugin ? "NativePlugin" : "UtsPlugin";
		}
		return RecordApp.Current.Key + "(" + tag2 + ")";
		// #endif
		return RecordApp.Current.Key;
	};

	var recStart = async () => {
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
		if(isUpFileIng.value){
			message.value.open()
			messageText.value = '正在上传音频中，请稍后录音'
			return
		}
		vue3This.$refs.player?.setPlayBytes(null);
		showPlayer.value = false
		// 在微信小程序中调用
		// await recordStore.startRecording();
		// upName.value = `${strFormatMonthTime(Date.now())} 录音.wav`;
		await startRecordingWithVisualization(vue3This, {
			sampleRate: 16000,
			bitRate: 16
		}, (buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) => {
			isUpFileIng.value = false
			// 自定义的处理回调
			recordStore.startRecording(RecordApp.GetCurrentRecOrNull()); // 存储录音实例
			recordStore.duration = duration
			recpowert.value = formatTime(duration, 1);
		});
	}

	// 上传解析文件
	const recUploadLast = async (blob) => {
		recpowert.value = ''
		// 将 ArrayBuffer 转换为临时文件路径（小程序专用）
		const tempFilePath = await new Promise((resolve) => {
			const fs = wx.getFileSystemManager();
			const fileName = `rec_${Date.now()}.wav`;
			fs.writeFile({
				filePath: wx.env.USER_DATA_PATH + '/' + fileName,
				data: blob,
				encoding: 'binary',
				success: () => resolve(wx.env.USER_DATA_PATH + '/' + fileName),
				fail(res) {
					console.log('失败了', res);
				}
			});
		});
		tempShareFilePath.value = tempFilePath
		upLoadVedioFile(tempFilePath, recordStore.upName, false)
	};

	const upLoadVedioFile = (val, name, isUpload) => {
		// 执行上传
		uni.uploadFile({
			// url: 'https://www.zxsl.zxmap.cn/ai-api/business/meeting/getSimple',
			url: 'http://192.168.110.113:8003/business/meeting/getSimple',
			filePath: val,
			name: 'file', // 对应后端接收参数名
			formData: {
				sessionKey: userId.value,
				topic: 'soundWebSocket',
				fileName: name
			},
			header: {
				'Content-Type': 'multipart/form-data',
				'Authorization': 'Bearer ' + userStore.userInfo.token
			},
			success: (res) => {
				uni.hideLoading()
				stillUp.value = '0'
				uToastRef.value.show({
					type: 'success',
					message: '上传成功',
					title: '上传成功'
				});
				isUpFileIng.value = false
				if (isUpload) {
					uni.navigateTo({
						url: '/pages/list/index'
					});
				}
				// getList()
			},
			fail: (err) => {
				stillUp.value = '0'
				recordStore.upName = null
				uni.showToast({
					title: '上传失败，请重试',
					icon: 'none'
				});
			}
		});
	}

	var recStop = async () => {
		reclog("正在结束录音...");
		uToastRef.value.show({
			type: 'loading',
			message: '正在上传',
			title: '正在上传'
		});
		await recordStore.stopRecording()
		await stopRecording(async (aBuf, duration, mime) => {
			await recUploadLast(aBuf);
			var aBuf_renderjs = "this.audioData";
			var recSet = (RecordApp.GetCurrentRecOrNull() || {
				set: {
					type: "wav"
				}
			}).set;
			showPlayer.value = true
			await vue3This.$refs.player?.setPlayBytes(aBuf, aBuf_renderjs, duration, mime, recSet,
				Recorder, recordStore.upName);
			messageText.value = '我们为了保护用户隐私，不后台存储用户录音，建议保存至文件助手，不然丢失!!!'
			message.value.open()
		})
	}

	// 暂停
	const recPause = () => {
		pauseRecording((aBufData, durationData, mimeData) => {
			recordStore.pauseRecording(aBufData, durationData)
		})
	}

	// 继续
	const recResume = async () => {
		await resumeRecording()
		await recordStore.resumeRecording()
		await reconnectWaveView(vue3This, (buffers, powerLevel, duration, sampleRate, newBufferIdx,
			asyncEnd) => {
			recpowert.value = formatTime(duration, 1);
			recordStore.duration = duration
		});
	}

	const reclog = (msg, color) => { //别的地方会读取
		var now = new Date();
		var t = ("0" + now.getHours()).substr(-2) +
			":" + ("0" + now.getMinutes()).substr(-2) +
			":" + ("0" + now.getSeconds()).substr(-2);
		var txt = "[" + t + "]" + msg;
		reclogs.value.splice(0, 0, {
			txt: txt,
			color: color
		});
	}
	// const reclog=vue3This.reclog=(msg,color)=>{ //别的地方会读取
	// 	var now=new Date();
	// 	var t=("0"+now.getHours()).substr(-2)
	// 		+":"+("0"+now.getMinutes()).substr(-2)
	// 		+":"+("0"+now.getSeconds()).substr(-2);
	// 	var txt="["+t+"]"+msg;
	// 	console.log(txt);
	// 	reclogs.value.splice(0,0,{txt:txt,color:color});
	// }
	const formatTime = (ms, showSS) => {
		var ss = ms % 1000;
		ms = (ms - ss) / 1000;
		var s = ms % 60;
		ms = (ms - s) / 60;
		var m = ms % 60;
		ms = (ms - m) / 60;
		var h = ms,
			v = "";
		if (h > 0) v += (h < 10 ? "0" : "") + h + ":";
		v += (m < 10 ? "0" : "") + m + ":";
		v += (s < 10 ? "0" : "") + s;
		if (showSS) v += "." + ("00" + ss).substr(-3,2);
		return v;
	}

	//测试用，兼容性问题
	var isHBuilder_4_28 = false;
	if ((!vue3This.$root || !vue3This.$root.$scope) && vue3This.$scope) {
		isHBuilder_4_28 = true;
	}
	const HBuilder_4_28V = ref(isHBuilder_4_28);
	const HBuilder_4_28Tips = ref('是否存在兼容问题：' + (isHBuilder_4_28 ? '存在' : '不存在') +
		'，已知：仅限于使用vue3的组合式API写法时(setup)，在HBuilder 4.28.2024092502上存在和老版本不兼容问题（4.29已修复，其他新的版本未知），无法获取到vue3This.$root下面的属性，老版本4.24无此问题，使用选项式API也无此问题，新版本组件已做好了兼容适配。注意：当存在兼容问题时，别的测试页面中使用到的this.$XXX属性在组合式API中一样可能无法使用，比如this.$parent就不好使了'
	);
	if (isHBuilder_4_28) console.warn(HBuilder_4_28Tips.value);
	else console.log(HBuilder_4_28Tips.value);

	//测试用，打印this里面的对象
	var traceThis = (function() {
		var vals = ["逻辑层可用：<pre style='white-space:pre-wrap'>"];
		var trace = (val) => {
			if (/func/i.test(typeof val)) val = "[Func]";
			try {
				val = "" + val;
			} catch (e) {
				val = "[?" + (typeof val) + "]"
			}
			return '<span style="color:#bbb">=' + val.substr(0, 50) + '</span>';
		}
		for (var k in globalThis) {
			//vals.push('globalThis.'+k);
		}
		for (var k in this) {
			vals.push('this.' + k + trace(this[k]));
		}
		for (var k in this.$) {
			vals.push('this.$.' + k + trace(this.$[k]));
		}
		vals.push('this.$root' + trace(this.$root));
		for (var k in this.$root) {
			vals.push('this.$root.' + k + trace(this.$root[k]));
		}
		vals.push('this.$root.$vm' + trace(this.$root.$vm));
		vals.push('this.$vm' + trace(this.$vm));
		for (var k in this.$root.$vm) {
			vals.push('this.$root.$vm.' + k + trace(this.$root.$vm[k]));
		}
		vals.push('this.$root.$scope' + trace(this.$root.$scope));
		vals.push('this.$scope' + trace(this.$scope));
		if (this.$root.$scope) {
			for (var k in this.$root.$scope) {
				vals.push('this.$root.$scope.' + k + trace(this.$root.$scope[k]));
			}
			for (var k in this.$root.$scope.$page) {
				vals.push('this.$root.$scope.$page.' + k + trace(this.$root.$scope.$page[k]));
			}
		} else {
			if (this.$scope) {
				for (var k in this.$scope) {
					vals.push('this.$scope.' + k + trace(this.$scope[k]));
				}
				for (var k in this.$scope.$page) {
					vals.push('this.$scope.$page.' + k + trace(this.$scope.$page[k]));
				}
			}
			for (var k in this.$page) {
				vals.push('this.$page.' + k + trace(this.$page[k]));
			}
		}
		vals.push("</pre>");
		traceThisHtml.value = vals.join("\n	");

		setTimeout(() => {
			RecordApp.UniWebViewEval(this, 'traceThis__vue3_capi()');
		});
	}).bind(vue3This);
	const traceThisHtml = ref('');
</script>

<style>
	.recwave {
		height: 100px;
		width: 100vw;
		margin-top: 20px;
		/* 关键修改 */
	}

	.recwave canvas {
		height: 100px;
		width: 100vw;
	}

	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #FFFFFF;
		/* border-bottom: 1px solid #EEEEEE; */
	}

	.nav-back {
		font-size: 20px;
	}

	.nav-title {
		font-size: 19px;
		font-weight: bold;
		text-align: center;
		position: absolute;
		bottom: 10px;
	}

	.user-avatar {
		position: absolute;
		left: 15px;
		bottom: 10px;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		overflow: hidden;
	}

	.user-avatar image {
		width: 100%;
		height: 100%;
	}

	.page-content {
		flex: 1;
	}

	.page-content_main {
		position: absolute;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-items: center;
		margin-top: 30px;
		width: 100%;
		/* 确保宽度充满 */
		justify-content: space-between;
		/* 左对齐 */
		bottom: 9vh;
	}

	.main-box_index {
		width: 90%;
		/* width: calc(50% - 10px); */
		/* 固定宽度计算（减去间隙的一半） */
		min-width: 0;
		/* 防止内容溢出影响布局 */
		border-radius: 15px;
		border: 1px solid #ececec;
		box-sizing: border-box;
		padding: 20px 10px;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
		/* 添加以下属性确保内容不会撑开盒子 */
		overflow: hidden;
		word-break: break-word;
		/* 长文本自动换行 */
		margin-top: 40px;
	}

	.third-block {
		flex: 1;
		/* 等分容器 */
		min-width: 0;
		/* 防止内容溢出 */
		display: flex;
		justify-content: center;
		/* 水平居中 */
		align-items: center;
		/* 垂直居中 */
		padding: 0 10px;
		/* 添加呼吸间隙 */
	}

	/* 录音圆圈 */
	.circle {
		margin: 0;
		flex-shrink: 0;
		/* 禁止缩放 */
	}

	.circle-body {
		width: 110rpx;
		height: 110rpx;
		background-color: #0089FF;
		border-radius: 50%;
		margin: auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}

	.circle-body-title {
		font-size: 35rpx;
		color: #ffffff;
	}

	.circle-body__content {
		font-size: 28rpx;
		color: #d6d6d6;
	}

	.third-block_btn {
		line-height: 2.3;
		font-size: 13px;
		background-color: #007aff;
		color: #fff;
		width: 88px;
		padding: 0 1.34em
	}

	.content-main {
		/* height: 100%; */
		overflow-y: auto;
		padding: 20px 10px;
		display: flex;
		flex-wrap: wrap;
		gap: 15px;
		/* justify-content: space-between; */
	}

	.main-box {
		width: calc(50% - 7.5px);
		/* 固定宽度计算（减去间隙的一半） */
		min-width: 0;
		/* 防止内容溢出影响布局 */
		border-radius: 15px;
		border: 1px solid #ececec;
		box-sizing: border-box;
		padding: 20px;
		/* 添加以下属性确保内容不会撑开盒子 */
		overflow: hidden;
		word-break: break-word;
		/* 长文本自动换行 */
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
	}

	.main-box_title {
		display: -webkit-box;
		/* 关键属性 */
		-webkit-box-orient: vertical;
		/* 文字垂直排列 */
		-webkit-line-clamp: 2;
		/* 限制显示两行 */
		overflow: hidden;
		text-overflow: ellipsis;
		line-height: 1.5;
		/* 建议设置行高，避免文字重叠 */
		height: 3em;
		/* 两行高度（1.5行高 x 2） */
	}

	.main-box_status {
		display: flex;
		flex-direction: row;
		margin-top: 10px;
	}

	.recwave-WaveView {
		margin-top: 80px;
		/* 调整数值，控制向下偏移的距离 */
	}

	::v-deep .uni-file-picker {
		display: none !important;
	}
	::v-deep .uni-popup-message__box{
		margin-top: 10vh;
	}
</style>