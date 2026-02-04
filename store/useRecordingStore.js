import {
	defineStore
} from 'pinia';
import {
	strFormatMinutesColumn
} from '@/utils/format.js'

export const useRecordingStore = defineStore('recording', {
	state: () => ({
		isRecording: false, // 管理全局录音状态
		isPaused: false, // 是否暂停
		recorderData: null, // 保存录音数据
		audioBlob: null, // 保存录音的 Blob 数据
		duration: 0, // 录音时长
		recorderInstance: null, // 录音实例
		upName: null
	}),
	actions: {
		startRecording(instance) {
			this.isRecording = true;
			this.isPaused = false;
			this.recorderInstance = instance; // 记录录音实例
			// 生成简易时间格式: record_YYYYMMDD_HHMMSS.wav
			const now = new Date();
			const year = now.getFullYear();
			const month = String(now.getMonth() + 1).padStart(2, '0');
			const day = String(now.getDate()).padStart(2, '0');
			const hours = String(now.getHours()).padStart(2, '0');
			const minutes = String(now.getMinutes()).padStart(2, '0');
			const seconds = String(now.getSeconds()).padStart(2, '0');
			this.upName = `record_${year}${month}${day}_${hours}${minutes}${seconds}.mp3`;
		},
		stopRecording(audioData, duration) {
			this.isRecording = false;
			this.isPaused = false;
			this.recorderData = audioData;
			this.duration = duration;
			this.recorderInstance = null;
		},
		pauseRecording(audioData, duration) {
			this.isRecording = true;
			this.isPaused = true;
			this.recorderData = audioData;
			this.duration = duration;
		},
		resumeRecording() {
			this.isRecording = true;
			this.isPaused = false;
		},
		cancelRecording(){
			this.isRecording = false;
			this.isPaused = false;
			this.recorderData = null;
			this.audioBlob = null;
			this.duration = 0;
			this.recorderInstance = null;
			this.upName = null;
		},
		setAudio(blob) {
			this.audioBlob = blob;
		},
		toggleRecording() {
			this.isRecording = !this.isRecording;
		},
		// 完整清理所有状态，释放内存
		clearAll() {
			this.isRecording = false;
			this.isPaused = false;
			this.recorderData = null;
			this.audioBlob = null;
			this.duration = 0;
			this.recorderInstance = null;
			this.upName = null;
		},
	},
});