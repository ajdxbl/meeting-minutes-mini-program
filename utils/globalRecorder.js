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
let pendingChunks = []; // 待合并的小片段缓冲区
let pendingSize = 0; // 待合并片段的总大小
const BATCH_SIZE = 512 * 1024; // 每 512KB 合并一次，减少数组长度

export function getRecordingStore() {
	if (!recordingStore) {
		recordingStore = useRecordingStore(pinia); // 确保 pinia 被传入
	}
	return recordingStore
}

const store = getRecordingStore()

export function recReq() {
	RecordApp.UniNativeUtsPlugin = {
		nativePlugin: true
	}; // 恢复原生插件配置值
	RecordApp.RequestPermission(() => {
		// 已获得录音权限
	}, (errMsg, isUserNotAllow) => {
		if (isUserNotAllow) {
			wx.showModal({
				title: "需要录音权限",
				content: "请到设置中允许小程序访问麦克风",
				confirmText: "打开设置",
				success: (res) => {
					if (res.confirm) wx.openSetting();
				}
			});
		}
		console.error('请求录音权限失败:', errMsg);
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
	});
}

/**
 * 开始录音，并在指定的 canvas 上显示波形
 * @param {Object} options - 配置项，例如 { sampleRate: 16000, bitRate: 16 }
 * @param {Function} onProcessCallback - 处理录音数据的回调函数
 * @param {HTMLCanvasElement} waveCanvasElement - 绘制波形的 canvas 元素（可选）
 */
export function startRecordingWithVisualization(vue3This, options = {}, onProcessCallback) {
	if (recordingStatus) return Promise.resolve(true); // 如果已在录音，直接返回
	const {
		sampleRate = 16000, bitRate = 32
	} = options;

	// 重置长时间录音相关变量
	clearBufferIdx = 0;
	audioChunks = [];

	const set = {
		type: 'mp3', // MP3 格式支持 takeoffEncodeChunk，且文件更小
		sampleRate: sampleRate,
		bitRate: bitRate,
		takeoffEncodeChunk: (chunkBytes) => {
			const chunk = new Uint8Array(chunkBytes);
			pendingChunks.push(chunk);
			pendingSize += chunk.length;
			if (pendingSize >= BATCH_SIZE) {
				const merged = new Uint8Array(pendingSize);
				let offset = 0;
				for (const c of pendingChunks) {
					merged.set(c, offset);
					offset += c.length;
				}
				audioChunks.push(merged);
				pendingChunks = [];
				pendingSize = 0;
			}
		},
		onProcess: function(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) {
			recpowert = formatTime(duration, 1);
			aBufData = buffers && buffers.length ? buffers[buffers.length - 1] : null;
			durationData = duration;
			powerLevelData = powerLevel;
			sampleRateData = sampleRate;
			mimeData = 'mp3';
			if (vue3This.waveView && buffers && buffers.length) {
				vue3This.waveView.input(buffers[buffers.length - 1], powerLevel, sampleRate);
			}
			if (typeof onProcessCallback === 'function') {
				onProcessCallback(buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd);
			}
			if (clearBufferIdx > newBufferIdx) {
				clearBufferIdx = 0;
			}
			for (let i = clearBufferIdx; i < newBufferIdx; i++) {
				buffers[i] = null;
			}
			clearBufferIdx = newBufferIdx;
		}
	};

	return new Promise((resolve, reject) => {
		try {
			RecordApp.Start(set, () => {
				recordingStatus = true;
				resolve(true);
			}, (errMsg) => {
				recordingStatus = false;
				waveView = null;
				audioChunks = [];
				pendingChunks = [];
				pendingSize = 0;
				clearBufferIdx = 0;
				aBufData = null;
				powerLevelData = null;
				sampleRateData = null;
				durationData = 0;
				reject(new Error(errMsg || '开始录音失败'));
			});
		} catch (e) {
			recordingStatus = false;
			reject(e);
		}
	});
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
	const currentRec = RecordApp.GetCurrentRecOrNull();
	
	if (recordingStatus || currentRec) {
		recordingStatus = false;
		
		RecordApp.Stop((aBuf, duration, mime) => {
			waveView = null;
			
			// 先处理剩余的 pendingChunks
			if (pendingChunks.length > 0) {
				const merged = new Uint8Array(pendingSize);
				let offset = 0;
				for (const c of pendingChunks) {
					merged.set(c, offset);
					offset += c.length;
				}
				audioChunks.push(merged);
				pendingChunks = [];
				pendingSize = 0;
			}
			
			// 如果使用了 takeoffEncodeChunk，aBuf 长度为 0，需要手动合并
			let finalBuffer = aBuf;
			if (audioChunks.length > 0 && (!aBuf || aBuf.byteLength === 0)) {
				finalBuffer = mergeAudioChunksOptimized(audioChunks);
			}
			// 清理所有缓存数据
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
			console.error('录音停止失败:', errMsg);
			waveView = null;
			audioChunks = [];
			pendingChunks = [];
			pendingSize = 0;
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
		if (typeof onProcessCallback === 'function') {
			onProcessCallback(null, 0, '');
		}
	}
}

/**
 * 优化的音频片段合并函数
 * 使用预分配 + 单次遍历，减少内存分配和 GC 压力
 */
function mergeAudioChunksOptimized(chunks) {
	if (!chunks || chunks.length === 0) {
		return new ArrayBuffer(0);
	}
	
	// 单次遍历：同时计算总长度并记录每个 chunk 的偏移量
	let totalLength = 0;
	const offsets = new Array(chunks.length);
	for (let i = 0; i < chunks.length; i++) {
		offsets[i] = totalLength;
		totalLength += chunks[i].length;
	}
	
	// 预分配目标数组
	const merged = new Uint8Array(totalLength);
	
	// 单次遍历复制数据
	for (let i = 0; i < chunks.length; i++) {
		merged.set(chunks[i], offsets[i]);
		// 立即释放已复制的 chunk，减少内存峰值
		chunks[i] = null;
	}
	
	return merged.buffer;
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
	const currentRec = RecordApp.GetCurrentRecOrNull();
	if (currentRec) {
		RecordApp.Resume();
		recordingStatus = true;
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
		pendingChunks = [];
		pendingSize = 0;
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