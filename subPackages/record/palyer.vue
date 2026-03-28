<template>
	<view>
		<view :class="Class" :style="{display:show?'':'none'}" style="margin-top: 10%;">
			<view v-if="show" class="audio-player">
				<scroll-view
					class="subtitle-box"
					scroll-y
					:scroll-into-view="scrollIntoView"
					scroll-with-animation
				>
					<view
						v-for="(item, index) in subtitleItems"
						:key="index"
						:id="'subtitle-' + index"
						:class="[
							'subtitle-item',
							highlightIndex === index ? 'active' : '',
							flipInIndex === index ? 'flip-in' : '',
							flipOutIndex === index ? 'flip-out' : ''
						]"
					>
						{{ item.text }}
					</view>
				</scroll-view>
				<view class="audio-player-main">
					<!-- 播放按钮：准备中显示 loading，否则显示播放/暂停 -->
					<view v-if="isPreparing" class="audio-player-play" style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
						<up-loading-icon size="24" color="#4f84ff"></up-loading-icon>
					</view>

					<up-icon
						v-else
						class="audio-player-play"
						:name="playing ? 'pause-circle-fill' : 'play-circle-fill'"
						color="#4f84ff"
						size="32"
						:bold="true"
						@click="playStart"
					></up-icon>
					<text class="audio-time-text">{{player_currentTime}}</text>
					<slider
						class="audio-player-slider"
						:value="player_position"
						@change="setPlayerPosition"
						:max="100"
						:min="0"
						step="1"
						block-size="14"
						activeColor="#4f84ff"
						backgroundColor="#e3edff"
						block-color="#4f84ff"
					></slider>
					<text class="audio-time-text">{{player_duration}}</text>
					<button class="share-btn" @click="shareFile">
						<up-icon class="audio-player-setting" name="share" color="#606266" size="20"></up-icon>
					</button>
				</view>
			</view>
			<view class="shareFileMsg"></view>
			
			<!-- <view v-if="show && showControlUI">
				<view style="padding-top:20px">
					<slider :value="player_position" @change="setPlayerPosition" step="1" max="100" min="0"></slider>
				</view>
				<view style="padding:0 10px;display:flex;flex-direction:row;">
					<view style="flex:1">{{player_currentTime}}</view>
					<view style="flex:1;text-align: right;">{{player_duration}}</view>
				</view>
			</view> -->
			
			<view class="h5Audio"></view>
		</view>
		<view style="color:#f60">{{statusMsg}}</view>
	</view>
</template>

<script setup>
import { ref, getCurrentInstance, defineProps, watch, computed, nextTick } from 'vue';

// 引入 RecordApp 和 $T
let RecordApp, $T;

// 定义文本
const show = ref(false);
const statusMsg = ref("");
const Class = ref("a" + Math.random().toString().replace(".", ""));
const showControlUI = ref(false);
const useNvuePlayer = ref(true);
const useAppRenderjs = ref(false);
const playing = ref(false);
const player_position = ref(0);
const player_currentTime = ref("00:00");
const player_duration = ref("00:00");
const player_durationNum = ref(0);
const isPreparing = ref(false); // 播放器准备中状态
// 定义其他
const playUrl = ref("");
const playUrl_wav = ref("");
const audio = ref(null);
const playSide = ref(0);
const playEl = ref(null);
const T_pause = ref("");
const T_play = ref("");
const T_download = ref("");
const aBuf0New = ref()
const pathNew = ref()
const upName = ref("")
const highlightIndex = ref(-1)
const scrollIntoView = ref('')
const flipInIndex = ref(-1)
const flipOutIndex = ref(-1)
let flipTimerIn = null
let flipTimerOut = null

const props = defineProps({
  reclog: {
    type: Function,
    required: true
  },
  subtitles: {
    type: Array,
    default: () => []
  }
});

const subtitleItems = computed(() => {
	const list = props.subtitles || []
	const SUBTITLE_LEAD_MS = 900
	const HIGHLIGHT_TAIL_MS = 220
	const MIN_SEG_MS = 800
	const out = list.map((s) => {
		const start = typeof s?.startMs === 'number'
			? s.startMs
			: (typeof s?.startTime === 'number'
				? s.startTime
				: (typeof s?.start_time === 'number' ? s.start_time : 0))
		const endRaw = typeof s?.endMs === 'number'
			? s.endMs
			: (typeof s?.endTime === 'number'
				? s.endTime
				: (typeof s?.end_time === 'number' ? s.end_time : 0))
		let startShifted = start
		let end = endRaw
		if (!(typeof end === 'number') || end <= 0) end = start
		try {
			const lead = typeof SUBTITLE_LEAD_MS === 'number' && SUBTITLE_LEAD_MS > 0 ? SUBTITLE_LEAD_MS : 0
			startShifted = Math.max(0, start - lead)
			end = Math.max(startShifted, end - lead)
		} catch (e) {}
		if (end <= startShifted) end = startShifted + MIN_SEG_MS
		const rawEndMs = end
		end = end + HIGHLIGHT_TAIL_MS
		return {
			text: s?.text || '',
			startMs: startShifted,
			endMsRaw: rawEndMs,
			endMs: end
		}
	})
	out.sort((a, b) => (a.startMs || 0) - (b.startMs || 0))
	try {
		const OVERLAP_MS = 60
		for (let i = 0; i < out.length - 1; i++) {
			const cur = out[i]
			const next = out[i + 1]
			const nextStart = typeof next?.startMs === 'number' ? next.startMs : 0
			const maxEnd = Math.max((cur?.startMs || 0) + MIN_SEG_MS, nextStart + OVERLAP_MS)
			if (typeof cur?.endMs === 'number') cur.endMs = Math.min(cur.endMs, maxEnd)
		}
	} catch (e) {}
	return out
})

const findHighlightIndex = (curSubMs) => {
	try {
		const list = subtitleItems.value || []
		if (!list.length) return -1
		const t = typeof curSubMs === 'number' && Number.isFinite(curSubMs) ? curSubMs : 0
		// Prefer latest matching segment (handles overlaps)
		for (let i = list.length - 1; i >= 0; i--) {
			const s = list[i]
			const st = typeof s?.startMs === 'number' ? s.startMs : 0
			const ed = typeof s?.endMs === 'number' ? s.endMs : 0
			if (t >= st && t <= ed) return i
		}
		// If in a gap, keep highlighting the last started segment to avoid blanks
		for (let i = list.length - 1; i >= 0; i--) {
			const s = list[i]
			const st = typeof s?.startMs === 'number' ? s.startMs : 0
			if (t >= st) return i
		}
		return 0
	} catch (e) {
		return -1
	}
}

const getCalibratedSubtitleTimeMs = (audioCurMs, audioDurMs) => {
	try {
		const list = subtitleItems.value || []
		if (!list.length) return audioCurMs
		const last = list[list.length - 1]
		const subtitleEndMs = typeof last?.endMsRaw === 'number'
			? last.endMsRaw
			: (typeof last?.endMs === 'number' ? last.endMs : 0)
		if (!subtitleEndMs || !audioDurMs) return audioCurMs
		let scale = subtitleEndMs / audioDurMs
		if (!scale || !Number.isFinite(scale)) return audioCurMs
		// Never compress subtitle timeline (scale < 1) since it causes systematic lag
		if (scale < 1) scale = 1
		return Math.max(0, Math.round(audioCurMs * scale))
	} catch (e) {
		return audioCurMs
	}
}

watch(
	() => props.subtitles,
	(v) => {
		try {
			highlightIndex.value = -1
			scrollIntoView.value = ''
		} catch (e) {
			highlightIndex.value = -1
			scrollIntoView.value = ''
		}
	},
	{ immediate: true, deep: true }
)

watch(
	() => highlightIndex.value,
	(idx, prev) => {
		if (!show.value) return
		if (typeof idx !== 'number' || idx < 0) return
		const target = 'subtitle-' + idx
		if (scrollIntoView.value === target) {
			scrollIntoView.value = ''
		}
		nextTick(() => {
			scrollIntoView.value = target
		})
		try {
			if (flipTimerIn) clearTimeout(flipTimerIn)
			if (flipTimerOut) clearTimeout(flipTimerOut)
		} catch (e) {}
		if (typeof prev === 'number' && prev >= 0 && prev !== idx) {
			flipOutIndex.value = prev
			flipTimerOut = setTimeout(() => {
				flipOutIndex.value = -1
			}, 320)
		}
		flipInIndex.value = idx
		flipTimerIn = setTimeout(() => {
			flipInIndex.value = -1
		}, 320)
	}
)

// 获取文本
const getTexts = () => {
	return {
		T_pause: $T?$T("oozQ::暂停播放",":Pause"):"",
		T_play: $T?$T("PPxS::播放",":Play"):"",
		T_download: $T?$T("jtJH::分享",":Download and save"):""
	};
};

// 获取页面实例
const getPage=(type)=>{
	const instance = getCurrentInstance();
	let p = null;
	if (instance) {
		p = instance.proxy.$parent;
	}
	while (p) {
		if (p.reclog) {
				return p;
		}
		p = p.$parent;
	}
	const ps = getCurrentPages();
	p = ps[ps.length - 1];
	const currentPageData = p.data;
	return p;
}

// 记录日志
const reclog = (...args) => {
	const p = getPage('1'); //这一部分很奇怪
	if (props.reclog) {
		props.reclog.apply(p, args);
	} else {
		console.error('reclog 方法未通过 props 传递');
	}
};

// 设置状态信息
const status = (msg) => {
    msg = msg ? $T("w7J2::播放器创建中：", ":Player is being created: ") + msg : "";
    statusMsg.value = msg;
    if (msg) reclog(msg);
    // if (msg) RecordApp.CLog(msg);
}

// 格式化时间
const formatTime = (ms, showSS) => {
	let ss = ms % 1000;
	ms = (ms - ss) / 1000;
	let s = ms % 60;
	ms = (ms - s) / 60;
	let m = ms % 60;
	ms = (ms - m) / 60;
	let h = ms, v = "";
	if(h > 0) v += (h < 10?"0":"") + h + ":";
	v += (m < 10?"0":"") + m + ":";
	v += (s < 10?"0":"") + s;
	if(showSS) v += "″" + ("00" + ss).substr(-3);
	return v;
}

const createAudio = (type,aBuf0,mime0,aBuf,duration,mime) => {
	show.value=false;
	status("");
	playing.value=false;
	isPreparing.value=true; // 开始准备
	player_durationNum.value=duration;
	player_duration.value=formatTime(duration);
	player_currentTime.value="00:00";
	player_position.value=0;
	aBuf0New.value = aBuf0
	var fileName="recordapp-"+Date.now()+"."+type;
	
	//使用uni自带的播放器播放，nvue里面不支持h5播放
	if(useNvuePlayer.value){
		showControlUI.value=true;
		
		// 先显示播放器界面（播放按钮显示 loading）
		show.value = true;
		
		// 异步保存文件，完成后恢复播放按钮
		setTimeout(() => {
			const fs = uni.getFileSystemManager();
			const userDataPath = typeof wx !== 'undefined' && wx.env ? wx.env.USER_DATA_PATH : (uni.env && uni.env.USER_DATA_PATH ? uni.env.USER_DATA_PATH : '');
			const filePath = userDataPath + '/' + fileName;
			
			try {
				// 同步写入文件
				fs.writeFileSync(filePath, aBuf0, 'binary');
				playUrl.value = filePath;
				pathNew.value = filePath;
				reclog($T("FtgC::文件已保存在：",":File has been saved at: ") + filePath);
				RecordApp.CLog($T("GXCV::播放器创建完成，可以播放了",":The player is created and can be played"));
			} catch (err) {
				status($T("9AGy::保存文件失败，将无法播放：",":Failed to save the file and will not be able to play it: ") + (err.message || err));
			} finally {
				isPreparing.value = false; // 准备完成，恢复播放按钮
			}
		}, 50); // 延迟执行，让 UI 先渲染
		return;
	}

	show.value=false;
	isPreparing.value=false;
	reclog($T("B1fH::当前环境未适配播放方式",":The current environment does not adapt to the playback method"),1);
}


const setPosFn =(e)=>{
	var val=e.detail.value;
	if(!audio.value){
		playFn();
		setTimeout(()=>setPosFn(e),80);
		return;
	}
	var sid=playSide.value;
	startProgressTimer(audio.value, sid);
	if(audio.value._ended){
		audio.value._ended=false;
	}
	var time=Math.round(player_durationNum.value*val/100);
	// 先更新一次UI，避免拖动后视觉卡住
	player_position.value=val;
	player_currentTime.value=formatTime(time);
	try{ audio.value.pause(); }catch(err){}
	audio.value.seek(time/1000);
	audio.value.play();
	try {
		const curAudioMs = Math.max(0, Math.round((audio.value.currentTime || 0) * 1000))
		const curSubMs = getCalibratedSubtitleTimeMs(curAudioMs, player_durationNum.value || 0)
		const idx = findHighlightIndex(curSubMs)
		highlightIndex.value = idx
	} catch (e) {
		highlightIndex.value = -1
	}
}

const startProgressTimer = (audioObj, sid) => {
	if (!audioObj) return;
	if (audioObj.timer) return;
	audioObj.timer = setInterval(() => {
		if (playSide.value != sid) return;
		if (!audioObj.timer) return;
		const durMsFromAudio = audioObj.duration && !Number.isNaN(audioObj.duration)
			? Math.round(audioObj.duration * 1000)
			: 0
		const dur = durMsFromAudio > 0 ? durMsFromAudio : (player_durationNum.value || 0)
		if (!dur) return
		const curAudioMs = Math.max(0, Math.round((audioObj.currentTime || 0) * 1000))
		const curSubMs = getCalibratedSubtitleTimeMs(curAudioMs, dur)
		try {
			highlightIndex.value = findHighlightIndex(curSubMs)
		} catch (e) {
			highlightIndex.value = -1
		}
		var pos = Math.min(100, Math.round(curAudioMs / dur * 100));
		playing.value = !audioObj.paused;
		if (durMsFromAudio > 0) {
			player_durationNum.value = dur;
			player_duration.value = formatTime(dur);
		}
		player_currentTime.value = formatTime(curAudioMs);
		player_position.value = pos;
	}, 100);
}

const playFn =()=>{
	// 准备中不允许播放
	if (isPreparing.value) {
		return;
	}
	
	var sid=playSide.value;
	if(audio.value){
		if(audio.value.sid==sid){
			if(audio.value.paused){
				if(audio.value._ended){
					audio.value.seek(0);
					audio.value._ended=false;
					player_position.value=0;
					player_currentTime.value="00:00";
				}
				startProgressTimer(audio.value, sid);
				audio.value.play();
			}else{
				audio.value.pause();
			}
			return;
		}
		stopFn();
	}
	
	// 创建音频上下文（全局已在 main.js 设置 setInnerAudioOption）
	audio.value = uni.createInnerAudioContext();
	audio.value.src=playUrl_wav.value||playUrl.value;
	audio.value.sid=sid;
	
	audio.value.onError((res)=>{
		reclog($T("JRu4::onError 播放错误：",":onError Playback error: ")+res.errMsg,1);
	});

	audio.value.onCanplay(()=>{
		if(playSide.value!=sid)return;
		const durSec = audio.value && audio.value.duration;
		if(durSec && !Number.isNaN(durSec) && durSec > 0){
			const dur=Math.round(durSec*1000);
			player_durationNum.value=dur;
			player_duration.value=formatTime(dur);
		}
	});

	audio.value.onEnded(()=>{
		if(playSide.value!=sid)return;
		audio.value._ended=true;
		if(audio.value && audio.value.timer){
			clearInterval(audio.value.timer);
			audio.value.timer=null;
		}
		playing.value=false;
		player_currentTime.value=player_duration.value;
		player_position.value=100;
	});

	if(audio.value.onStop){
		audio.value.onStop(()=>{
			if(playSide.value!=sid)return;
			if(audio.value && audio.value.timer){
				clearInterval(audio.value.timer);
				audio.value.timer=null;
			}
			playing.value=false;
			player_position.value=100;
		});
	}
	startProgressTimer(audio.value, sid);
		
	audio.value.seek(0);
	audio.value.play();
	
	if(playUrl_wav.value){
		status($T("7ity::使用转码的wav播放",":Play using transcoded wav"));
	}
}
const stopFn=()=>{
	if(audio.value){
		if(audio.value.timer){
			clearInterval(audio.value.timer);
			audio.value.timer = null;
		}
		try{ audio.value.stop(); }catch(e){ }
		try{ audio.value.destroy(); }catch(e){ }
		audio.value = null;
	}
}

const saveFileFn=()=>{
	reclog($T("OAiD::{1}字节文件已保存在：",":The {1} byte file has been saved at: ",0,aBuf0New.value.byteLength)+pathNew.value,2);
	// #ifdef MP-WEIXIN
	var sys=wx.getSystemInfoSync();
	if(sys.platform=="devtools"){
		wx.saveVideoToPhotosAlbum({//开发工具可以直接弹出保存对话框
			filePath:playUrl.value
			,fileName: upName.value
			,success:()=>{
				reclog($T("bWZ1::保存文件成功",":File saved successfully"));
			}
			,fail:(e)=>{
				reclog($T("3v4Y::保存文件失败：",":Failed to save file: ")+e.errMsg);
			}
		});
		return;
	}
	wx.shareFileMessage({
		filePath:playUrl.value
		,fileName: upName.value
		,success:()=>{
			reclog($T("5Zi2::分享文件成功，请到聊天中找到文件消息，保存即可",":File sharing is successful. Please find the file message in the chat and save it."));
		}
		,fail:(e)=>{
			reclog($T("nSDU::分享文件失败：",":Failed to share file: ")+e.errMsg);
		}
	});
	// #endif
}

// 分享文件
const shareFile = () => {
	saveFileFn();
};

// 开始播放
const playStart = () => {
	playFn();
};

// 停止播放
const playStop = () => {
	stopFn();
};

// 设置播放器位置
const setPlayerPosition = (e) => {
	setPosFn(e);
};

//直接设置播放数据 或 转码成wav播放
const setPlayBytes = (aBuf,aBuf_renderjs,duration,mime,recSet,Recorder,name) => {
	show.value=false;
	playStop();
	playSide.value=(playSide.value||0)+1;
	status("");
	var aBuf0=aBuf, mime0=mime;
	if(!aBuf){
		return;
	}
	RecordApp=Recorder.RecordApp; $T=Recorder.i18n.$T;
	var o=getTexts();
	T_pause.value = o.T_pause;
	T_play.value = o.T_play;
	T_download.value = o.T_download;
	upName.value = name;
	
	var end=()=>{
		createAudio(recSet.type,aBuf0,mime0,aBuf,duration,mime)
	}
	
	// 关键优化：MP3 格式可以直接播放，不需要转码成 WAV
	// 只有 PCM 等原始格式才需要转码
	if (recSet.type === 'mp3') {
		console.log('MP3 格式直接播放，跳过转码');
		end();
		return;
	}
	
	if(!RecordApp.UniIsApp() || RecordApp.UniWithoutAppRenderjs && !useAppRenderjs.value){
		var wav=Recorder[recSet.type+"2wav"],t1=Date.now();
		if(!wav) return end();
		var wavData=aBuf;
		if(recSet.type=="pcm") wavData={ sampleRate:recSet.sampleRate,bitRate:recSet.bitRate,blob:aBuf };
		status($T("bHhO::正在转码成wav...",":Converting to wav..."));
		wav(wavData,(wavBuf,dur,mie)=>{
			aBuf=wavBuf; duration=dur; mime=mie;
			reclog($T("MhM5::已转码成wav以供播放，耗时{1}ms",":Transcoded to wav for playback, takes {1}ms",0,Date.now()-t1));
			end();
		},(msg)=>{
			reclog($T("oSeh::转码成wav失败：",":Transcoding to wav failed: ")+msg,1);
			end();
		});
	}else{
		//App里面到renderjs中进行转码，如果逻辑层加载了编码器，可以去掉这段代码直接走上面的逻辑
		var cb=RecordApp.UniMainCallBack((val)=>{ //接收renderjs数据回调
			if(val.errMsg){ reclog($T("LU2T::转码成wav失败：",":Transcoding to wav failed: ")+val.errMsg,1); end(); return; }
			if(val.ok==2){ end(); return; } //未转码
			reclog($T("65fk::已转码成wav以供播放，耗时{1}ms",":Transcoded to wav for playback, takes {1}ms",0,Date.now()-cbT1));
			aBuf=RecordApp.UniMainTakeBigBytes(val.dataId); duration=val.dur; mime=val.mie;
			end();
		});
		var bigBytes=null,bt1=0,cbT1=Date.now();
		if(!aBuf_renderjs){
			bigBytes=aBuf0; bt1=Date.now();
			aBuf_renderjs="BigBytes";
			RecordApp.CLog("[播放器]正在将"+aBuf0.byteLength+"字节音频数据发送到renderjs，因为可能需要转码成wav，可能会比较慢");
		}
		status($T("XkoT::正在调用renderjs处理音频数据，此格式如果提供了{1}2wav，将会转码成wav，会比较耗时...",":Renderjs is being called to process audio data. If {1}2wav is provided in this format, it will be transcoded into wav, which will be more time-consuming...",0,recSet.type));
		RecordApp.UniWebViewVueCall(getPage('6'),`
			if(${bt1})RecordApp.CLog("[播放器]完成传输${aBuf0.byteLength}字节的数据到renderjs，耗时"+(Date.now()-${bt1})+"ms");
			var recSet=${JSON.stringify(recSet)}, aBuf0=${aBuf_renderjs}, aBuf=aBuf0, duration, mime;
			var end=function(err){
				This.player_buffer=aBuf,t1=Date.now();
				if(err) return RecordApp.UniWebViewSendToMain({action:"${cb}",errMsg:err});
				if(aBuf==aBuf0) return RecordApp.UniWebViewSendToMain({action:"${cb}",ok:2});
				RecordApp.CLog("[播放器]开始传输"+aBuf.byteLength+"字节的数据回逻辑层，可能会比较慢");
				RecordApp.UniWebViewSendBigBytesToMain(aBuf,function(dataId){//数据可能很大
					RecordApp.CLog("[播放器]完成传输"+aBuf.byteLength+"字节的数据回逻辑层，耗时"+(Date.now()-t1)+"ms");
					RecordApp.UniWebViewSendToMain({action:"${cb}",ok:1,dataId:dataId,dur:duration,mie:mime});
				},end);
			};
			var wav=Recorder[recSet.type+"2wav"];
			if(!wav) return end();
			var wavData=aBuf;
			if(recSet.type=="pcm") wavData={ sampleRate:recSet.sampleRate,bitRate:recSet.bitRate,blob:aBuf };
			wav(wavData,function(wavBuf,dur,mie){
				aBuf=wavBuf; duration=dur; mime=mie;
				end();
			},function(msg){
				end("${$T("mzxq::转码成wav失败：",":Transcoding to wav failed: ")}"+msg);
			});
		`,bigBytes);
	}
}

// 导出方法和数据
defineExpose({
	shareFile,
	playStart,
	playStop,
	setPlayerPosition,
	setPlayBytes
});
</script>

<style>
	.subtitle-box {
		padding: 0 16px 10px 16px;
		font-size: 14px;
		color: #303133;
		line-height: 20px;
		min-height: 20px;
		word-break: break-all;
		height: 250rpx;
		box-sizing: border-box;
		overflow-y: auto;
	}

	.subtitle-item {
		margin-bottom: 6px;
	}

	.subtitle-item.active {
		color: #ffffff;
		background-color: #1677ff;
		padding: 4px 12px;
		border-radius: 8px;
		font-weight: bold;
	}

	.subtitle-item.flip-in {
		transform-origin: 50% 0%;
		transform-style: preserve-3d;
		animation: subtitle-flip-in 320ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
		will-change: transform, opacity;
	}

	.subtitle-item.flip-out {
		transform-origin: 50% 0%;
		transform-style: preserve-3d;
		animation: subtitle-flip-out 320ms cubic-bezier(0.4, 0, 0.2, 1) both;
		will-change: transform, opacity;
	}

	@keyframes subtitle-flip-in {
		0% {
			opacity: 0.4;
			transform: perspective(700px) rotateX(-78deg) translate3d(0, -8px, 0);
		}
		100% {
			opacity: 1;
			transform: perspective(700px) rotateX(0deg) translate3d(0, 0, 0);
		}
	}

	@keyframes subtitle-flip-out {
		0% {
			opacity: 1;
			transform: perspective(700px) rotateX(0deg) translate3d(0, 0, 0);
		}
		100% {
			opacity: 0;
			transform: perspective(700px) rotateX(78deg) translate3d(0, 10px, 0);
		}
	}

	.audio-player {
		margin: 0 16px 10px 16px;
		height: 340rpx;
		/* padding: 10px 16px; */
		/* background-color: #f5f9ff; */
		/* border-radius: 24px; */
	}

	.audio-player-main {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.audio-player-play {
		margin-right: 12px;
	}

	.audio-player-slider {
		flex: 1;
		margin: 0 12px;
	}

	.audio-time-text {
		width: 44px;
		font-size: 12px;
		color: #606266;
		text-align: center;
	}

	.audio-player-setting {
		margin-left: 12px;
	}

	.share-btn {
		padding: 0;
		margin: 0;
		border: none;
		background-color: transparent;
		width: 20px;
		height: 20px;
		line-height: 20px;
	}

	.share-btn::after {
		border: none;
	}
</style>