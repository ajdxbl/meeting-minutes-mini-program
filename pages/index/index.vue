<template>
	<view> <!-- 最外层最好是有唯一个view，否则可能会出现各种莫名其妙的bug -->
		<!-- 自定义导航栏 -->
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<!-- 用户头像 -->
			<view class="user-avatar">
				<image :src="userAvatarUrl" mode="aspectFit"></image>
			</view>
			<!-- 导航栏标题（可选） -->
			<view class="nav-title">首页</view>
		</view>
		<view class="page-content">
			<!-- 可视化绘制 -->				<!-- 可视化波形，只需创建需要用到的canvas就行，canvas需要指定宽高（下面style里指定了300*100） -->
			<view>
				<!-- <view style="height:40px;width:300px;background:#999;position:relative;">
					<view style="height:40px;background:#0B1;position:absolute;" :style="{width:recpowerx+'%'}"></view>
					<view style="padding-left:50px; line-height:40px; position: relative;">{{recpowert}}</view>
				</view> -->
				
				<!-- <view style="padding-top:5px"></view> -->
				<view class="recwave">
					<canvas type="2d" class="recwave-WaveView"></canvas>
				</view>
			</view>
			<!-- 控制按钮 -->
			<view class="page-content_main">
				<!-- 打卡圆圈 -->
				<view class="third-block">
					<uni-file-picker  limit="1" 
						v-model="value" file-mediatype="all">
						<button class="third-block_btn">上传录音</button>
					</uni-file-picker>
				</view>
				<view class="third-block">
					<view class="circle"
					>
					  <view class="circle-body" style="background-color: #f5f6ff">
						  <up-icon v-if="!recIng" name="mic" color="#a4a1fb" size="50" @click="recStart"></up-icon>
						  <view class="" v-else>
							<up-icon v-if="!recStopStu" name="pause" color="#a4a1fb" size="50" @click="recPause"></up-icon>
							<up-icon v-else name="play-right-fill" color="#a4a1fb" size="50" @click="recResume"></up-icon>
						  </view>
						  <!-- <up-icon name="mic" color="#a4a1fb" size="24" ></up-icon> -->
					  </view>
					</view>
				</view>
				<view class="third-block">
					<up-icon v-if="recIng" name="mic-off" color="#a4a1fb" size="50" @click="recStop"></up-icon>
				</view>
			</view>
			
			<!-- 手撸播放器 -->
			<view style="padding-top:10px">
				<Player ref="player" :reclog="reclog" />
			</view>
			
			<!-- 日志输出 -->
			<!-- <view style="padding-top:10px">
				<view v-for="obj in reclogs" :key="obj.idx" style="border-bottom:1px dashed #666;padding:5px 0;">
					<view :style="{color:obj.color==1?'red':obj.color==2?'green':obj.color}">
						{{obj.txt}}
					</view>
				</view>
			</view> -->
		</view>
		<strong></strong>
	</view>
</template>

<script setup>
// import TestPlayer from './test_player.vue'; //手撸的一个跨平台播放器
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


import { ref, getCurrentInstance, onMounted, onUnmounted } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import pic from '@/static/logo.png'

import { sendMessageContent } from '../../api/index.js';
import { useAuthStore } from '@/store/index.js';

const appUseH5Rec=ref(false);
const recpowerx=ref(0);
const recpowert=ref("");
const reclogs=ref([]);

var vue3This=getCurrentInstance().proxy; //必须定义到最外面，getCurrentInstance得到的就是当前实例this

// 自定义导航栏的高度
const navBarHeight = ref(0);
const userAvatarUrl = ref(pic)
const recIng = ref(false)
const recStopStu = ref(false)
const fileList1 = ref([]);
const userStore = useAuthStore();
const userId = ref(userStore.userId);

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
	recReq()
	reclog("onMounted");
	vue3This.isMounted=true; RecordApp.UniPageOnShow(vue3This); //onShow可能比mounted先执行，页面准备好了时再执行一次
});
onUnmounted(()=>{
	RecordApp.Stop(); //清理资源，如果打开了录音没有关闭，这里将会进行关闭
});
onShow(()=>{
	reclog("onShow");
	if(vue3This.isMounted) RecordApp.UniPageOnShow(vue3This); //onShow可能比mounted先执行，页面可能还未准备好
});


var appUseH5RecClick=()=>{
	appUseH5Rec.value=!appUseH5Rec.value;
	RecordApp.Current=null;
	reclog('切换了appUseH5Rec='+appUseH5Rec.value+'，重新请求录音权限后生效',"#f60");
};
var currentKeyTag=()=>{
	if(!RecordApp.Current) return "[?]";
	// #ifdef APP
	var tag2="Renderjs+H5";
	if(RecordApp.UniNativeUtsPlugin){
		tag2=RecordApp.UniNativeUtsPlugin.nativePlugin?"NativePlugin":"UtsPlugin";
	}
	return RecordApp.Current.Key+"("+tag2+")";
	// #endif
	return RecordApp.Current.Key;
};

// 请求录音权限
var recReq=()=>{
	if(appUseH5Rec.value){//测试时指定使用h5录音
		RecordApp.UniNativeUtsPlugin=null;
	}else{
		RecordApp.UniNativeUtsPlugin={nativePlugin:true}; //恢复原生插件配置值
	}
	
	/****【在App内使用app-uni-support.js的授权许可】编译到App平台时仅供测试用（App平台包括：Android App、iOS App），不可用于正式发布或商用，正式发布或商用需先联系作者获得授权许可（编译到其他平台时无此授权限制，比如：H5、小程序，均为免费授权）
	获得授权许可后，请解开下面这行注释，并且将**部分改成你的uniapp项目的appid，即可解除所有限制；使用配套的原生录音插件或uts插件时可不进行此配置
	****/
	//RecordApp.UniAppUseLicense='我已获得UniAppID=*****的商用授权';
	
	if(RecordApp.UniIsApp()){
		RecordApp.UniWebViewVueCall(vue3This,'this.testCall("这里测试一下直接调用renderjs中的方法")')
	}
	reclog("正在请求录音权限...");
	RecordApp.UniWebViewActivate(vue3This); //App环境下必须先切换成当前页面WebView
	RecordApp.RequestPermission(()=>{
		reclog(currentKeyTag()+" 已获得录音权限，可以开始录音了",2);
	},(msg,isUserNotAllow)=>{
		if(isUserNotAllow){//用户拒绝了录音权限
			//这里你应当编写代码检查wx.getSetting中的scope.record录音权限，引导用户进行授权
			wx.showModal({
				title:"需要录音权限"
				,content:"请到设置中允许小程序访问麦克风"
				,confirmText:"打开设置"
				,success:(res)=>{
					if(res.confirm) wx.openSetting();
				}
			});
		}
		reclog(currentKeyTag()+" "
			+(isUserNotAllow?"isUserNotAllow,":"")+"请求录音权限失败："+msg,1);
	});
}
var recStart=()=>{
	// vue3This.$refs.player.setPlayBytes(null);
	recIng.value = true
	
	reclog(currentKeyTag()+" 正在打开...");
	RecordApp.UniWebViewActivate(vue3This); //App环境下必须先切换成当前页面WebView
	RecordApp.Start({
		type:"wav"
		,sampleRate:16000
		,bitRate:16
		
		,onProcess:(buffers,powerLevel,duration,sampleRate,newBufferIdx,asyncEnd)=>{
			//全平台通用：可实时上传（发送）数据，配合Recorder.SampleData方法，将buffers中的新数据连续的转换成pcm上传，或使用mock方法将新数据连续的转码成其他格式上传，可以参考Recorder文档里面的：Demo片段列表 -> 实时转码并上传-通用版；基于本功能可以做到：实时转发数据、实时保存数据、实时语音识别（ASR）等
			
			//注意：App里面是在renderjs中进行实际的音频格式编码操作，此处的buffers数据是renderjs实时转发过来的，修改此处的buffers数据不会改变renderjs中buffers，所以不会改变生成的音频文件，可在onProcess_renderjs中进行修改操作就没有此问题了；如需清理buffers内存，此处和onProcess_renderjs中均需要进行清理，H5、小程序中无此限制
			//注意：如果你要用只支持在浏览器中使用的Recorder扩展插件，App里面请在renderjs中引入此扩展插件，然后在onProcess_renderjs中调用这个插件；H5可直接在这里进行调用，小程序不支持这类插件；如果调用插件的逻辑比较复杂，建议封装成js文件，这样逻辑层、renderjs中直接import，不需要重复编写
			
			recpowerx.value=powerLevel;
			recpowert.value=formatTime(duration,1)+" / "+powerLevel;
			
			//H5、小程序等可视化图形绘制，直接运行在逻辑层；App里面需要在onProcess_renderjs中进行这些操作
			// #ifdef H5 || MP-WEIXIN
			if(vue3This.waveView){
				vue3This.waveView.input(buffers[buffers.length-1],powerLevel,sampleRate);
			}
			// #endif
		}
		,onProcess_renderjs:`function(buffers,powerLevel,duration,sampleRate,newBufferIdx,asyncEnd){
			//App中在这里修改buffers才会改变生成的音频文件
			//App中是在renderjs中进行的可视化图形绘制，因此需要写在这里，this是renderjs模块的this（也可以用This变量）；如果代码比较复杂，请直接在renderjs的methods里面放个方法xxxFunc，这里直接使用this.xxxFunc(args)进行调用
			if(this.waveView){
				this.waveView.input(buffers[buffers.length-1],powerLevel,sampleRate);
			}
		}`
		
		,takeoffEncodeChunk:!vue3This.takeoffEncodeChunkSet?null:(chunkBytes)=>{
			//全平台通用：实时接收到编码器编码出来的音频片段数据，chunkBytes是Uint8Array二进制数据，可以实时上传（发送）出去
			//App中如果未配置RecordApp.UniWithoutAppRenderjs时，建议提供此回调，因为录音结束后会将整个录音文件从renderjs传回逻辑层，由于uni-app的逻辑层和renderjs层数据交互性能实在太拉跨了，大点的文件传输会比较慢，提供此回调后可避免Stop时产生超大数据回传
		}
		,takeoffEncodeChunk_renderjs:!vue3This.takeoffEncodeChunkSet?null:`function(chunkBytes){
			//App中这里可以做一些仅在renderjs中才生效的事情，不提供也行，this是renderjs模块的this（也可以用This变量）
		}`
		
		,start_renderjs:`function(){
			//App中可以放一个函数，在Start成功时renderjs中会先调用这里的代码，this是renderjs模块的this（也可以用This变量）
			//放一些仅在renderjs中才生效的事情，比如初始化，不提供也行
		}`
		,stop_renderjs:`function(aBuf,duration,mime){
			//App中可以放一个函数，在Stop成功时renderjs中会先调用这里的代码，this是renderjs模块的this（也可以用This变量）
			this.audioData=aBuf; //留着给Stop时进行转码成wav播放
		}`
	},()=>{
		reclog(currentKeyTag()+" 录制中 wav"+(appUseH5Rec.value?" appUseH5Rec":""),2);
		
		//创建音频可视化图形绘制，App环境下是在renderjs中绘制，H5、小程序等是在逻辑层中绘制，因此需要提供两段相同的代码（宽高值需要和canvas style的宽高一致）
		RecordApp.UniFindCanvas(vue3This,[".recwave-WaveView"],`
			this.waveView=Recorder.WaveView({compatibleCanvas:canvas1, width:300, height:100});
		`,(canvas1)=>{
			vue3This.waveView=Recorder.WaveView({compatibleCanvas:canvas1, width:300, height:100});
		});
	},(msg)=>{
		reclog(currentKeyTag()+" 开始录音失败："+msg,1);
	});
}

// 上传解析文件
const recUploadLast = async (blob) => {
	// 将 ArrayBuffer 转换为临时文件路径（小程序专用）
	const tempFilePath = await new Promise((resolve) => {
		const fs = wx.getFileSystemManager();
		const fileName = `rec_${Date.now()}.wav`;
		fs.writeFile({
			filePath: wx.env.USER_DATA_PATH + '/' + fileName,
			data: blob,
			encoding: 'binary',
			success: () => resolve(wx.env.USER_DATA_PATH + '/' + fileName)
		});
	});

	// 执行上传
	uni.uploadFile({
		url: 'http://192.168.110.111:8003/business/contract/analysis',
		filePath: tempFilePath,
		name: 'file', // 对应后端接收参数名
		formData: { 
			sessionKey: userId.value,
			topic: 'soundWebSocket'
		},
		header: { 
			'Content-Type': 'multipart/form-data',
			// 'Authorization': 'Bearer ' + userStore.userInfo.token 
		},
		success: (res) => {
			console.log('上传成功', JSON.parse(res.data));
		},
		fail: (err) => {
			console.error('上传失败', err);
			uni.showToast({ title: '上传失败，请重试', icon: 'none' });
		}
	});
};

var recStop= async ()=>{
	reclog("正在结束录音...");
	RecordApp.Stop(async (aBuf,duration,mime)=>{
		//全平台通用：aBuf是ArrayBuffer音频文件二进制数据，可以保存成文件或者发送给服务器
		//App中如果在Start参数中提供了stop_renderjs，renderjs中的函数会比这个函数先执行
		console.log('不不行嘛？',aBuf);
		await recUploadLast(aBuf);
		var recSet=(RecordApp.GetCurrentRecOrNull()||{set:{type:"wav"}}).set;
		reclog("已录制["+mime+"]："+formatTime(duration,1)+" "+aBuf.byteLength+"字节 "
				+recSet.sampleRate+"hz "+recSet.bitRate+"kbps",2);
		
		var aBuf_renderjs="this.audioData";
		
		//播放，部分格式会转码成wav播放
		await vue3This.$refs.player.setPlayBytes(aBuf,aBuf_renderjs,duration,mime,recSet,Recorder);
	},(msg)=>{
		reclog("结束录音失败："+msg,1);
	});
}

// 暂停
const recPause = () => {
	recStopStu.value = true
	if(RecordApp.GetCurrentRecOrNull()){
		RecordApp.Pause();
		// this.wdtPauseT=Date.now()*2; //永不监控onProcess超时
		reclog("已暂停");
	}
}

// 继续
const recResume = () => {
	recStopStu.value = false
	if(RecordApp.GetCurrentRecOrNull()){
		RecordApp.Resume();
		// this.wdtPauseT=Date.now()+1000; //1秒后再监控onProcess超时
		reclog("继续录音中...");
	}
}


const reclog=(msg,color)=>{ //别的地方会读取
	var now=new Date();
	var t=("0"+now.getHours()).substr(-2)
		+":"+("0"+now.getMinutes()).substr(-2)
		+":"+("0"+now.getSeconds()).substr(-2);
	var txt="["+t+"]"+msg;
	console.log(txt);
	reclogs.value.splice(0,0,{txt:txt,color:color});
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
const formatTime=(ms,showSS)=>{
	var ss=ms%1000;ms=(ms-ss)/1000;
	var s=ms%60;ms=(ms-s)/60;
	var m=ms%60;ms=(ms-m)/60;
	var h=ms, v="";
	if(h>0) v+=(h<10?"0":"")+h+":";
	v+=(m<10?"0":"")+m+":";
	v+=(s<10?"0":"")+s;
	if(showSS)v+="″"+("00"+ss).substr(-3);;
	return v;
}

//测试用，兼容性问题
var isHBuilder_4_28=false;
if((!vue3This.$root || !vue3This.$root.$scope) && vue3This.$scope){
	isHBuilder_4_28=true;
}
const HBuilder_4_28V=ref(isHBuilder_4_28);
const HBuilder_4_28Tips=ref('是否存在兼容问题：'+(isHBuilder_4_28?'存在':'不存在')+'，已知：仅限于使用vue3的组合式API写法时(setup)，在HBuilder 4.28.2024092502上存在和老版本不兼容问题（4.29已修复，其他新的版本未知），无法获取到vue3This.$root下面的属性，老版本4.24无此问题，使用选项式API也无此问题，新版本组件已做好了兼容适配。注意：当存在兼容问题时，别的测试页面中使用到的this.$XXX属性在组合式API中一样可能无法使用，比如this.$parent就不好使了');
if(isHBuilder_4_28) console.warn(HBuilder_4_28Tips.value); else console.log(HBuilder_4_28Tips.value);

//测试用，打印this里面的对象
var traceThis=(function(){
	var vals=["逻辑层可用：<pre style='white-space:pre-wrap'>"];
	var trace=(val)=>{
		if(/func/i.test(typeof val))val="[Func]";
		try{ val=""+val;}catch(e){val="[?"+(typeof val)+"]"}
		return '<span style="color:#bbb">='+val.substr(0,50)+'</span>';
	}
	for(var k in globalThis){
		//vals.push('globalThis.'+k);
	}
	for(var k in this){
		vals.push('this.'+k+trace(this[k]));
	}
	for(var k in this.$){
		vals.push('this.$.'+k+trace(this.$[k]));
	}
	vals.push('this.$root'+trace(this.$root));
	for(var k in this.$root){
		vals.push('this.$root.'+k+trace(this.$root[k]));
	}
	vals.push('this.$root.$vm'+trace(this.$root.$vm));
	vals.push('this.$vm'+trace(this.$vm));
	for(var k in this.$root.$vm){
		vals.push('this.$root.$vm.'+k+trace(this.$root.$vm[k]));
	}
	vals.push('this.$root.$scope'+trace(this.$root.$scope));
	vals.push('this.$scope'+trace(this.$scope));
	if(this.$root.$scope){
		for(var k in this.$root.$scope){
			vals.push('this.$root.$scope.'+k+trace(this.$root.$scope[k]));
		}
		for(var k in this.$root.$scope.$page){
			vals.push('this.$root.$scope.$page.'+k+trace(this.$root.$scope.$page[k]));
		}
	}else{
		if(this.$scope){
			for(var k in this.$scope){
				vals.push('this.$scope.'+k+trace(this.$scope[k]));
			}
			for(var k in this.$scope.$page){
				vals.push('this.$scope.$page.'+k+trace(this.$scope.$page[k]));
			}
		}
		for(var k in this.$page){
			vals.push('this.$page.'+k+trace(this.$page[k]));
		}
	}
	vals.push("</pre>");
	traceThisHtml.value=vals.join("\n	");
	
	setTimeout(()=>{
		RecordApp.UniWebViewEval(this,'traceThis__vue3_capi()');
	});
}).bind(vue3This);
const traceThisHtml=ref('');
</script>

<style>
.recwave{
	/* border:1px solid #ccc; */
	height:100px;
	width:100vw;
}
.recwave canvas{
	height:100px;
	width:100vw;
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
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-top: 50%;
}

.page-content_main {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-items: center;
	margin-top: 20px;
	width: 100%; /* 确保宽度充满 */
	justify-content: space-between; /* 左对齐 */
}

.third-block {
  flex: 1;  /* 等分容器 */
  min-width: 0; /* 防止内容溢出 */
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
  padding: 0 10px; /* 添加呼吸间隙 */
}

/* 录音圆圈 */
.circle{ 
	margin: 0;
	flex-shrink: 0; /* 禁止缩放 */
}

.circle-body {
	width: 200rpx;
	height: 200rpx; 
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

.third-block_btn{
	line-height: 2.3;
	font-size: 13px;
	background-color: #007aff;
	color: #fff;
	width: 88px;
	padding: 0 1.34em
}
</style>
