import {
	defineStore
} from 'pinia';

export const useRecordingStore = defineStore('recording', {
	state: () => ({
		isRecording: false, // 管理全局录音状态
		isPaused: false, // 是否暂停
		recorderData: null, // 保存录音数据
		audioBlob: null, // 保存录音的 Blob 数据
		duration: 0, // 录音时长
		recorderInstance: null, // 录音实例
	}),
	actions: {
		startRecording(instance) {
			console.log(1111111111111111);
			this.isRecording = true;
			this.isPaused = false;
			this.recorderInstance = instance; // 记录录音实例
			console.log('没来吗1？',this.isRecording);
		},
		stopRecording(audioData, duration) {
			this.isRecording = false;
			this.isPaused = false;
			this.recorderData = audioData;
			this.duration = duration;
			this.recorderInstance = null;
			console.log(2222222222222222222,this.isPaused);
		},
		pauseRecording(audioData, duration) {
			console.log(7777777777777777);
			this.isRecording = true;
			this.isPaused = true;
			this.recorderData = audioData;
			this.duration = duration;
		},
		resumeRecording() {
			console.log(4444444444444444444);
			this.isRecording = true;
			this.isPaused = false;
		},
		setAudio(blob) {
			console.log(555555555555555);
			this.audioBlob = blob;
		},
		toggleRecording() {
			console.log(666666666666666666666);
			this.isRecording = !this.isRecording;
		},
	},
});