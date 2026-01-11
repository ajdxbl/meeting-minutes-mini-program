// globalRecorder.js
import Recorder from 'recorder-core';
// 引入波形绘制扩展
import 'recorder-core/src/extensions/waveview.js';
/** 引入RecordApp **/
import RecordApp from 'recorder-core/src/app-support/app.js'
// #ifdef MP-WEIXIN
// 可选引入微信小程序支持文件
import 'recorder-core/src/app-support/app-miniProgram-wx-support.js'
// #endif
// #ifdef H5 || MP-WEIXIN
// 引入 MP3 编码器（支持 takeoffEncodeChunk，文件更小）
import 'recorder-core/src/engine/mp3.js'
import 'recorder-core/src/engine/mp3-engine.js'
// #endif
import {
	useRecordingStore
} from '@/store/useRecordingStore.js';
import {
	createPinia
} from 'pinia';

// 全局变量
let recordingStatus = false;
let waveView = null; // 用于存储波形绘制实例
let recpowert = null;
let aBufData = null;
let powerLevelData = null;
let sampleRateData = null;
const pinia = createPinia(); // 创建 Pinia 实例
let recordingStore = null;
let durationData = 0; // 用于存储录音时长
let mimeData = null; // 用于存储 mime 类型数据

// 长时间录音优化：内存清理和实时编码数据收集
let clearBufferIdx = 0; // 已清理的 buffer 索引
let audioChunks = []; // 存储实时编码的音频片段

export function getRecordingStore() {
	if (!recordingStore) {
		recordingStore = useRecordingStore(pinia); // 确保 pinia 被传入
	}
	return recordingStore
}

const store = getRecordingStore()
if (store) {
	console.log('录音状态:', store.isRecording)
}

export function recReq() {
	RecordApp.UniNativeUtsPlugin = {
		nativePlugin: true
	}; // 恢复原生插件配置值
	console.log('正在请求录音权限...');
	RecordApp.RequestPermission(() => {
		console.log('已获得录音权限，可以开始录音了');
	}, (errMsg, isUserNotAllow) => {
		if (isUserNotAllow) { //用户拒绝了录音权限
			//这里你应当编写代码检查wx.getSetting中的scope.record录音权限，引导用户进行授权
			wx.showModal({
				title: "需要录音权限",
				content: "请到设置中允许小程序访问麦克风",
				confirmText: "打开设置",
				success: (res) => {
					if (res.confirm) wx.openSetting();
				}
			});
		}
		console.log('请求录音权限失败:', errMsg);
	});
}

export function drawCanvas(vue3This, callback) {
	RecordApp.UniFindCanvas(vue3This, [".recwave-WaveView"], `
	   this.waveView = Recorder.WaveView({
		 compatibleCanvas: canvas1,
		 width: 300,
		 height: 100
	   });
	 `, (canvas1) => {
		vue3This.waveView = Recorder.WaveView({
			compatibleCanvas: canvas1,
			width: 300,
			height: 100,
		});
		waveView = vue3This.waveView
		if (typeof callback === 'function') {
			callback(vue3This.waveView);
		}
		console.log('我再看看你：',waveView);
	});
}

/**
 * 开始录音，并在指定的 canvas 上显示波形
 * @param {Object} options - 配置项，例如 { sampleRate: 16000, bitRate: 16 }
 * @param {Function} onProcessCallback - 处理录音数据的回调函数
 * @param {HTMLCanvasElement} waveCanvasElement - 绘制波形的 canvas 元素（可选）
 */
export function startRecordingWithVisualization(vue3This, options = {}, onProcessCallback) {
	if (recordingStatus) return; // 如果已在录音，直接返回
	const {
		sampleRate = 16000, bitRate = 32
	} = options;

	// 重置长时间录音相关变量
	clearBufferIdx = 0;
	audioChunks = [];

	// 启动录音 - 使用 MP3 格式支持 takeoffEncodeChunk
	RecordApp.Start({
		type: 'mp3', // MP3 格式支持 takeoffEncodeChunk，且文件更小
		sampleRate: sampleRate,
		bitRate: bitRate,
		
		// 关键优化：实时获取编码后的音频片段，避免 Stop 时大数据回传
		takeoffEncodeChunk: (chunkBytes) => {
			// 实时收集编码后的数据，支持 2 小时长录音
			audioChunks.push(new Uint8Array(chunkBytes));
		},
		
		onProcess: function(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) {
			recpowert = formatTime(duration, 1);
			aBufData = buffers && buffers.length ? buffers[buffers.length - 1] : null;
			durationData = duration;
			powerLevelData = powerLevel;
			sampleRateData = sampleRate;
			mimeData = 'mp3';
			
			// 在小程序中直接在逻辑层绘制波形
			if (vue3This.waveView && buffers && buffers.length) {
				vue3This.waveView.input(buffers[buffers.length - 1], powerLevel, sampleRate);
			}
			
			// 关键优化：实时释放内存，支持 2 小时长录音
			if (clearBufferIdx > newBufferIdx) { 
				clearBufferIdx = 0; // 重新录音了就重置
			}
			for (let i = clearBufferIdx; i < newBufferIdx; i++) {
				buffers[i] = null; // 释放已处理的 buffer
			}
			clearBufferIdx = newBufferIdx;
			
			// 调用用户自定义的处理回调（如果有）
			if (typeof onProcessCallback === 'function') {
				onProcessCallback(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd);
			}
		}
	});
	// 记录录音状态
	recordingStatus = true;
	// store.startRecording(RecordApp.GetCurrentRecOrNull()); // 存储录音实例

	// 创建音频可视化图形绘制，H5、小程序在逻辑层绘制
	// RecordApp.UniFindCanvas(vue3This, [".recwave-WaveView"], `
	//    this.waveView = Recorder.WaveView({
	// 	 compatibleCanvas: canvas1,
	// 	 width: 300,
	// 	 height: 100
	//    });
	//  `, (canvas1) => {
	// 	console.log(888888888888888888888);
	// 	vue3This.waveView = Recorder.WaveView({
	// 		compatibleCanvas: canvas1,
	// 		width: 300,
	// 		height: 100
	// 	});
	// });
}

// 恢复波形绘制的具体逻辑
export function reconnectWaveView(vue3This, onProcessCallback) {
	const currentRec = RecordApp.GetCurrentRecOrNull();
	if (currentRec && currentRec.set) {
		// 重新设置 onProcess，确保数据绘制到正确的 canvas 上
		currentRec.set.onProcess = function(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) {

			// 记录时长及缓冲区数据
			recpowert = formatTime(duration, 1);
			aBufData = buffers && buffers.length ? buffers[buffers.length - 1] : null;
			durationData = duration;
			powerLevelData = powerLevel;
			sampleRateData = sampleRate;
			mimeData = 'mp3';
			
			// 触发 waveView 绘制
			if (vue3This.waveView) {
				vue3This.waveView.input(buffers[buffers.length - 1], powerLevel, sampleRate);
			}
			
			// 关键优化：实时释放内存，支持长时间录音
			if (clearBufferIdx > newBufferIdx) { 
				clearBufferIdx = 0;
			}
			for (let i = clearBufferIdx; i < newBufferIdx; i++) {
				buffers[i] = null;
			}
			clearBufferIdx = newBufferIdx;

			// 调用用户自定义的处理回调（如果有）
			if (typeof onProcessCallback === 'function') {
				onProcessCallback(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd);
			}
		};
	}
}

/**
 * 停止录音，同时清理波形绘制实例
 * @param {Function} onProcessCallback - 停止完成后的回调
 * @param {Function} onError - 错误回调（可选）
 */
export function stopRecording(onProcessCallback, onError) {
	// 优先检查 RecordApp 的实际录音状态，而不仅仅依赖 recordingStatus
	const currentRec = RecordApp.GetCurrentRecOrNull();
	
	console.log('stopRecording 调用, recordingStatus:', recordingStatus, ', currentRec:', !!currentRec);
	
	if (recordingStatus || currentRec) {
		// 先标记状态为停止中，防止重复调用
		recordingStatus = false;
		
		RecordApp.Stop((aBuf, duration, mime) => {
			console.log('RecordApp.Stop 成功回调, duration:', duration, ', aBuf size:', aBuf ? aBuf.byteLength : 0);
			// 清理波形实例
			waveView = null;
			
			// 关键优化：如果使用了 takeoffEncodeChunk，aBuf 长度为 0，需要手动合并
			let finalBuffer = aBuf;
			if (audioChunks.length > 0 && (!aBuf || aBuf.byteLength === 0)) {
				console.log('合并音频片段, 片段数:', audioChunks.length);
				// 合并所有音频片段
				const totalLength = audioChunks.reduce((sum, chunk) => sum + chunk.length, 0);
				const merged = new Uint8Array(totalLength);
				let offset = 0;
				for (const chunk of audioChunks) {
					merged.set(chunk, offset);
					offset += chunk.length;
				}
				finalBuffer = merged.buffer;
				console.log('合并完成, 总大小:', finalBuffer.byteLength);
			}
			// 清理所有缓存数据，释放内存
			audioChunks = [];
			clearBufferIdx = 0;
			aBufData = null;
			powerLevelData = null;
			sampleRateData = null;
			durationData = 0;
			
			if (typeof onProcessCallback === 'function') {
				onProcessCallback(finalBuffer, duration, mime);
			}
		}, (errMsg) => {
			console.error('RecordApp.Stop 失败:', errMsg);
			// 错误时也要确保状态已重置
			waveView = null;
			audioChunks = [];
			clearBufferIdx = 0;
			aBufData = null;
			powerLevelData = null;
			sampleRateData = null;
			durationData = 0;
			if (typeof onError === 'function') {
				onError(errMsg);
			}
		});
	} else {
		console.warn('stopRecording: 没有正在进行的录音');
		// 没有录音在进行，直接回调空数据
		if (typeof onProcessCallback === 'function') {
			onProcessCallback(null, 0, '');
		}
	}
}

/**
 * 暂停录音
 */
export function pauseRecording(onProcessCallback) {
	if (recordingStatus && RecordApp.GetCurrentRecOrNull()) {
		RecordApp.Pause();
		onProcessCallback(aBufData, durationData, mimeData);
	}
}

/**
 * 继续录音
 */
export function resumeRecording() {
	console.log('resumeRecording 调用, recordingStatus:', recordingStatus);
	const currentRec = RecordApp.GetCurrentRecOrNull();
	
	// 只要有录音实例就可以继续，不严格依赖 recordingStatus
	if (currentRec) {
		console.log('正在恢复录音...');
		RecordApp.Resume();
		recordingStatus = true; // 确保状态正确
		console.log('录音已恢复');
	} else {
		console.warn('resumeRecording: 没有录音实例可恢复');
	}
}

/**
 * 取消录音
 */
export function cancelRecording() {
	if (recordingStatus || RecordApp.GetCurrentRecOrNull()) {
		RecordApp.Stop(); // 清理资源
		recordingStatus = false;
		waveView = null;
		// 清理所有缓存数据，释放内存
		audioChunks = [];
		clearBufferIdx = 0;
		aBufData = null;
		powerLevelData = null;
		sampleRateData = null;
		durationData = 0;
	}
}

/**
 * 获取当前录音实例
 */
export function getRecorder() {
	return RecordApp.GetCurrentRecOrNull();
}

/**
 * 返回录音是否正在进行
 * 同时检查 recordingStatus 和 RecordApp 的实际状态
 */
export function isRecording() {
	const currentRec = RecordApp.GetCurrentRecOrNull();
	// 如果 RecordApp 有录音实例，说明确实在录音
	if (currentRec) {
		return true;
	}
	return recordingStatus;
}

/**
 * 返回当前的波形绘制实例（如果存在）
 */
export function getWaveView() {
	return waveView;
}

/**
 * 返回当前的录音文件
 */
export function getABufData() {
	return aBufData;
}

export function getPowerLevel() {
	return powerLevelData;
}

export function getSampleRate() {
	return sampleRateData;
}

/**
 * 返回录音时长样式
 */
export function formatTime(ms, showSS) {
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
	if (showSS) v += "." + ("00" + ss).substring(("00" + ss).length - 3, ("00" + ss).length - 1);
	return v;
}

/**
 * 返回录音时长
 */
export function getRecpowert() {
	return recpowert;
}