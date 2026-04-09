<template>
	<view class="main-container"> <!-- 最外层最好是有唯一个view，否则可能会出现各种莫名其妙的bug -->
		<!-- 自定义导航栏 -->
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">
			<!-- 用户头像 -->
			<!-- <view class="user-avatar">
				<image :src="userAvatarUrl" mode="aspectFit"></image>
			</view> -->
			<!-- 导航栏标题（可选） -->
			<view class="nav-title">{{recordStore.upName?.slice(0,-4)}}</view>
		</view>
		<view class="" style="height: 10px;background-color: #f5f7fb;"></view>
		<view class="page-content">
			<view class="" v-if="!recordStore.isRecording"
				style="display: flex;flex-direction: column;align-items: center;margin-top: 20px;">

        <view class="main-box_index" :style="{display:showPlayer?'':'none'}">
					<view class=""
						style="font-weight: 700;display: flex;flex-direction: row;justify-content: space-between;">
						录音
						<view class="" @click="gotoTaskPage"
							style="display: flex;flex-direction: row;justify-content: flex-end;font-weight: unset;">
							{{fromType=='list'?'返回列表':'返回首页'}}
							<up-icon name="arrow-right-double" color="#4f84ff" size="17" :bold="true"></up-icon>
						</view>
					</view>
					<view class="">
						<Player ref="player" :reclog="reclog" :subtitles="playerSubtitles" />
					</view>
					
					<!-- 语言类型选择 -->
					<view class="language-selector" style="margin-top: 20px;">
						<view class="language-label">语言类型</view>
						<view class="language-options">
							<view 
								class="language-option" 
								:class="{active: languageType === 'mandarin'}"
								@click="selectLanguage('mandarin')"
							>
								<view class="option-radio">
									<view class="option-radio-inner" v-if="languageType === 'mandarin'"></view>
								</view>
								<text>普通话</text>
							</view>
							<view 
								class="language-option" 
								:class="{active: languageType === 'dialect'}"
								@click="selectLanguage('dialect')"
							>
								<view class="option-radio">
									<view class="option-radio-inner" v-if="languageType === 'dialect'"></view>
								</view>
								<text>方言</text>
							</view>
						</view>
					</view>
					
					<!-- 上传按钮 -->
					<view class="upload-btn-container" style="margin-top: 80px;">
						<button 
							class="upload-btn" 
							@click="handleUpload"
							:disabled="isUploading"
							:style="{pointerEvents: isUploading ? 'none' : ''}"
						>
							{{ isUploading ? '上传中...' : '上传录音' }}
						</button>
					</view>
				</view>
			</view>
			<view class="record_box" v-show="recordStore.isRecording">
				<view style="height:15vh;width:100vw;display: flex;justify-content: center;align-items: center;">
					<view style="font-size: 50px;color: #313131;">{{recpowert}}</view>
				</view>
				<view class="recwave">
					<canvas v-show="!isShowingDialog" canvas-id="recwave" id="recwave" type="2d"
						class="recwave-WaveView" style="width: 100vw;height: 100px;"></canvas>
				</view>
				<view v-if="recordStore.isRecording" class="asr-box">
					<view class="asr-title">实时转写</view>
					<view style="flex: 1;">
						<voice-subtitle ref="subtitleRef" :scrollable="true" :height-rpx="320" />
					</view>
				</view>
			</view>
			<!-- 控制按钮 -->
			<view class="page-content_bottom">
				<view>
					<uni-notice-bar background-color="#ddedfe" color="#000" single text="为确保正常录音,录音期间请保持手机常亮,请勿熄屏" />
					<!-- <up-notice-bar :text="noticeContent" direction="column"></up-notice-bar> -->
				</view>
				<view class="page-content_main">
					<view class="third-block">
						<view class="" style="color: #000;" @click="cancelRec">
							取消
						</view>
					</view>
					<view class="third-block">
						<view class="" v-if="!recordStore.isRecording && !showPlayer">
							<uni-icons custom-prefix="iconfont" type="icon-luyin1" size="50" color="#4f84ff"
								@click="recStart"></uni-icons>
						</view>
						<view class="" v-else-if="recordStore.isRecording">
							<up-icon v-if="!recordStore.isPaused" name="pause-circle-fill" color="#4f84ff" size="50"
								@click="recPause"></up-icon>
							<up-icon v-else name="play-circle-fill" color="#4f84ff" size="50"
								@click="recResume"></up-icon>
						</view>
						<view class="" v-else>
							<!-- 录音完成后显示重新录音图标 -->
							<uni-icons custom-prefix="iconfont" type="icon-luyin1" size="50" color="#4f84ff"
								@click="reRecord"></uni-icons>
						</view>
					</view>
					<view class="third-block">
						<view class="" v-if="recordStore.isRecording" style="color: red;" @click="recStop">
							完成
						</view>
						<view class="" v-else-if="showPlayer" style="color: #4f84ff;" @click="reRecord">
							重新录音
						</view>
					</view>
				</view>
			</view>
		</view>
		<up-toast ref="uToastRef"></up-toast>
		<view>
			<!-- 提示信息弹窗 -->
			<uni-popup ref="message" type="message">
				<uni-popup-message type="warn" :message="messageText" :duration="0"
					:style="{ marginTop: navBarHeight + 10 + 'px' }"></uni-popup-message>
			</uni-popup>
		</view>
		<!-- <cover-view class="popup-mask">
			<cover-view class="popup-dialog">
				<view>是否取消当前录音？</view>
				<view style="display: flex; justify-content: space-around; margin-top: 10px;">
					<button @click="dialogConfirm">是</button>
					<button @click="dialogClose">否</button>
				</view>
			</cover-view>
		</cover-view> -->
		<view>
			<uni-popup ref="alertDialog" type="dialog">
				<uni-popup-dialog type="info" cancelText="否" confirmText="是" title="取消录音" content="是否取消当前录音?"
					@confirm="dialogConfirm" @close="dialogClose"></uni-popup-dialog>
			</uni-popup>
		</view>
		<view>
			<!-- 提示窗示例 -->
			<uni-popup ref="alertDialogStop" type="dialog">
				<uni-popup-dialog type="info" cancelText="知道了" confirmText="点击查看" title="实时录音已暂停"
					content="会议听悟小程序已被置于后台,实时录音已自动暂停。" @confirm="dialogStopConfirm"
					@close="dialogStopClose"></uni-popup-dialog>
			</uni-popup>
		</view>

		<view>
			<!-- 普通弹窗 -->
			<uni-popup ref="popup" background-color="#fff" borderRadius="20px 20px 20px 20px">
				<view class="popup-content" style="padding: 20px 40px;">
					<view class="box">
						<view class="line"></view>
						<view class="lineNew"></view>
						<view class="" style="text-align: center;">
							<uni-icons custom-prefix="iconfont" type="icon-luyin4" size="40"
								color="#5c98fb"></uni-icons>
							<view class="" style="color: #606671;margin-top: 4px;">
								录音开启中...
							</view>
						</view>
					</view>
				</view>
			</uni-popup>
		</view>
		<uni-popup ref="uploadLimitDialog" type="dialog">
			<view class="upload-limit-dialog">
				<view class="upload-limit-close" @click="closeUploadLimitDialog">
					<uni-icons type="closeempty" size="20" color="#909399"></uni-icons>
				</view>
				<view class="upload-limit-title">上传次数已达上限</view>
				<view class="upload-limit-content">
					{{ uploadLimitDialogContent || '邀请新用户即可增加上传次数，购买会员可无限制使用，或等到明天再试。' }}
				</view>
				<view class="upload-limit-actions">
					<button class="upload-limit-btn primary" @click="goToVipPage">去开通会员</button>
					<button class="upload-limit-btn primary" open-type="share" @click="closeUploadLimitDialog">分享邀请链接</button>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
	import Player from './palyer.vue'; //手撸的一个跨平台播放器
	import VoiceSubtitle from '@/components/voice-subtitle/voice-subtitle.vue'

	/** 先引入Recorder （ 需先 npm install recorder-core ）**/
	import Recorder from 'recorder-core';

	/** H5、小程序环境中：引入需要的格式编码器、可视化插件，App环境中在renderjs中引入 **/
	// #ifdef H5 || MP-WEIXIN
	//按需引入需要的录音格式编码器，用不到的不需要引入，减少程序体积；H5、renderjs中可以把编码器放到static文件夹里面用动态创建script来引入，免得这些文件太大
	import 'recorder-core/src/engine/mp3.js'
	import 'recorder-core/src/engine/mp3-engine.js'

	//可选引入可视化插件
	import 'recorder-core/src/extensions/waveview.js'
	// #endif

	/** 引入RecordApp **/
	import RecordApp from 'recorder-core/src/app-support/app.js'
	//【所有平台必须引入】uni-app支持文件
	import '../common/Recorder-UniCore/app-uni-support.js'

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
	import pako from 'pako'
	import {
		onShow,
		onReady,
		onHide,
		onLoad,
		onShareAppMessage
	} from '@dcloudio/uni-app'
	import {
		sendMessageContent,
		listAiTask
	} from '../../api/index.js';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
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
		cancelRecording,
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
	import {
		checkDailyUploadLimit,
		createMeetingSegment
	} from '@/api/index.js'
	import env from '@/env'
	import { getCurrentTeamId } from '@/utils/team.js'
  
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
	const userStore = useAuthStore();
	const userId = ref(userStore.userId);
	const lessTaskList = ref([])
	const stillUp = ref('0')
	let durationTimer = null;
	const tempShareFilePath = ref(null)
	const upName = ref(null)
	const showPlayer = ref(false)
	const messageText = ref('录音已完成，请点击上传按钮提交录音文件')
	const message = ref(null)
	const popup = ref(null)
	const alertDialog = ref(null)
	const alertDialogStop = ref(null)
	const noticeContent = ref('为确保正常录音,录音期间请保持手机常亮,请勿熄屏')
	const isShowingDialog = ref(false)
	const isLeave = ref(false)
	const fromType = ref(null)
	const languageType = ref('mandarin') // 默认选择普通话
	const isUploading = ref(false) // 上传状态
	const isProcessing = ref(false) // 录音操作处理中状态，防止重复点击
	const MAX_RECORDING_DURATION = 2 * 60 * 60 * 1000 // 最大录音时长 2 小时（毫秒）
	const uploadLimitDialog = ref(null)
	const uploadLimitDialogContent = ref('')
	const asrText = ref('')
	const asrPartial = ref('')
	const asrSegments = ref([])
	const playSubtitles = ref([])
	const playerSubtitles = ref([])
	const asrScrollIntoView = ref('')
	const recDurationMs = ref(0)
	const asrCurrentSegStartMs = ref(0)
	const subtitleRef = ref(null)
	let asrSegAutoId = 1
	let asrLastSegEndMs = 0
	let asrSentenceBuf = ''
	let asrPartialPrev = ''
	let asrPartialCommittedLen = 0
	let segmentStartMs = 0
	let segmentTextBuf = ''
	let asrSessionStartMs = 0
	let asrStopPending = false
	let asrLastUtterancesPayload = null
	const asrUtterKeySet = new Set()

	const uploadMeetingSegmentsBySubtitles = async (taskId) => {
		const subtitles = Array.isArray(playerSubtitles.value) ? playerSubtitles.value : []
		if (!subtitles.length) return

		for (let i = 0; i < subtitles.length; i++) {
			const s = subtitles[i] || {}
			const stMs = Number(s.startMs ?? s.startTime ?? s.start_time ?? 0)
			const edMs = Number(s.endMs ?? s.endTime ?? s.end_time ?? 0)
			const stSec = Math.max(0, Math.floor((Number.isFinite(stMs) ? stMs : 0) / 1000))
			const edSec = Math.max(stSec, Math.ceil((Number.isFinite(edMs) ? edMs : stMs) / 1000))
			const segmentText = (s.text || '').trim()
			const translatedText = (s.translatedText || s.translated_text || '').trim()
			const dialectType = (s.dialectType || s.dialect_type || '').trim()

			uni.showLoading({
				title: `上传分段 ${i + 1}/${subtitles.length}`,
				mask: true
			})

			const payload = {
				taskId: taskId,
				segmentIndex: i + 1,
				segmentStartTime: stSec,
				segmentEndTime: edSec,
				segmentText: segmentText || undefined,
				translatedText: translatedText || undefined,
				dialectType: dialectType || undefined,
				segmentStatus: 'COMPLETED'
			}
			// const res = await createMeetingSegment(payload)
			// const code = res && res.data ? res.data.code : null
			// if (code !== 200) {
			// 	const msg = (res && res.data && (res.data.msg || res.data.message)) ? (res.data.msg || res.data.message) : '上传分段失败'
			// 	throw new Error(msg)
			// }
		}
	}

	const ASR_LOCAL_LEAD_MS = 500
	const ASR_LOCAL_MIN_STEP_MS = 80

	const asrLocalEndMs = (rawEndMs) => {
		let t = typeof rawEndMs === 'number' && rawEndMs >= 0 ? rawEndMs : (recDurationMs.value || 0)
		t = Math.max(0, t - ASR_LOCAL_LEAD_MS)
		if (typeof asrLastSegEndMs === 'number' && t <= asrLastSegEndMs) {
			t = asrLastSegEndMs + ASR_LOCAL_MIN_STEP_MS
		}
		return t
	}

	const appendPlayerUtterances = (payload) => {
		try {
			if (!payload) return
			const resultObj = payload.result && typeof payload.result === 'object' ? payload.result : payload
			const utterances = Array.isArray(resultObj.utterances) ? resultObj.utterances : []
			if (!utterances.length) return
			for (let i = 0; i < utterances.length; i++) {
				const u = utterances[i]
				if (!u) continue
				const isLast = i === utterances.length - 1
				if (u.definite !== true && !isLast) continue
				const st0 = Number(u.start_time ?? u.startTime)
				const ed0 = Number(u.end_time ?? u.endTime)
				const text = (u.text || '').trim()
				if (!text) continue
				const st = (Number.isFinite(st0) ? st0 : 0) + (asrSessionStartMs || 0)
				const ed = (Number.isFinite(ed0) ? ed0 : st0) + (asrSessionStartMs || 0)
				const key = `${st}-${ed}-${text}`
				if (asrUtterKeySet.has(key)) continue
				asrUtterKeySet.add(key)
				playerSubtitles.value.push({
					startMs: Math.max(0, Math.round(st)),
					endMs: Math.max(0, Math.round(ed)),
					text
				})
			}
		} catch (e) {}
	}

	function commitSegment(endMs) {
		try {
			const end = typeof endMs === 'number' && endMs >= 0 ? endMs : (recDurationMs.value || 0)
			const start = typeof segmentStartMs === 'number' && segmentStartMs >= 0 ? segmentStartMs : 0
			const text = (segmentTextBuf || '').trim()
			if (text) {
				playSubtitles.value.push({
					startMs: start,
					endMs: end,
					text
				})
			}
			segmentStartMs = end
			segmentTextBuf = ''
		} catch (e) {}
	}

	let volcAsrClient = null
	let asrBufferIdx = 0
	let asrSeq = 1

	let asrStarted = false
	let asrReady = false
	let asrPending = []
	const ASR_PENDING_MAX = 80

	const ingestAsrFinalText = (text, endMs, forceFlush) => {
		try {
			if (!text) return
			let nowEndMs = asrLocalEndMs(endMs)
			asrSentenceBuf += text
			try {
				const curLive = (asrSentenceBuf || '').trim()
				subtitleRef.value && subtitleRef.value.setCurrentText && subtitleRef.value.setCurrentText(curLive)
			} catch (e) {}

			const startBase = asrLastSegEndMs
			const maxBufLen = 24
			const maxBufMs = 6000
			const shouldFlush = !!forceFlush || (asrSentenceBuf.length >= maxBufLen) || ((nowEndMs - startBase) >= maxBufMs)

			const sentences = []
			let cur = ''
			for (let i = 0; i < asrSentenceBuf.length; i++) {
				const ch = asrSentenceBuf[i]
				if (ch === '\n' || ch === '\r') {
					const raw = (cur || '').trim()
					if (raw) sentences.push({ text: raw, len: raw.length })
					cur = ''
					continue
				}
				cur += ch
				if (ch === '。' || ch === '！' || ch === '？') {
					const raw = (cur || '').trim()
					if (raw) sentences.push({ text: raw, len: raw.length })
					cur = ''
					continue
				}
				if (shouldFlush && (ch === '，' || ch === ',' || ch === ';' || ch === '；')) {
					if (cur && cur.trim().length >= 12) {
						const raw = (cur || '').trim()
						if (raw) sentences.push({ text: raw, len: raw.length })
						cur = ''
					}
				}
			}

			const remainder = (cur || '').trim()
			if (remainder && shouldFlush) {
				sentences.push({ text: remainder, len: remainder.length })
				cur = ''
			}

			if (sentences.length > 1) {
				const merged = []
				for (let i = 0; i < sentences.length; i++) {
					const s = sentences[i]
					const last = merged.length ? merged[merged.length - 1] : null
					if (last && s && (s.len || 0) > 0 && (s.len || 0) < 6 && (last.len || 0) < 40) {
						last.text = (last.text || '') + (s.text || '')
						last.len = (last.text || '').length
						continue
					}
					merged.push({ text: s.text, len: s.len })
				}
				sentences.length = 0
				for (let i = 0; i < merged.length; i++) sentences.push(merged[i])
			}

			if (!sentences.length) return
			let delta = nowEndMs - startBase
			const minStep = 80
			if (delta <= 0) {
				delta = sentences.length * minStep
				nowEndMs = startBase + delta
			}

			let totalLen = 0
			for (let i = 0; i < sentences.length; i++) totalLen += (sentences[i].len || 0)
			if (totalLen <= 0) totalLen = sentences.length

			let curStart = startBase
			let remainingMs = delta
			for (let i = 0; i < sentences.length; i++) {
				const isLast = i === sentences.length - 1
				let segDelta = 0
				if (isLast) {
					segDelta = remainingMs
				} else {
					segDelta = Math.round(delta * ((sentences[i].len || 1) / totalLen))
					if (segDelta < minStep) segDelta = minStep
					if (segDelta > remainingMs - minStep) segDelta = Math.max(minStep, remainingMs - minStep)
				}
				const segEnd = curStart + segDelta
				const seg = {
					id: asrSegAutoId++,
					startMs: curStart,
					endMs: segEnd,
					text: sentences[i].text
				}
				asrSegments.value.push(seg)
				try {
					subtitleRef.value && subtitleRef.value.pushLine && subtitleRef.value.pushLine(seg.text)
				} catch (e) {}
				curStart = segEnd
				remainingMs = nowEndMs - curStart
			}

			asrLastSegEndMs = nowEndMs
			asrCurrentSegStartMs.value = asrLastSegEndMs
			asrSentenceBuf = cur
			try {
				const curLive2 = (asrSentenceBuf || '').trim()
				subtitleRef.value && subtitleRef.value.setCurrentText && subtitleRef.value.setCurrentText(curLive2)
			} catch (e) {}
			nextTick(() => {
				const last = asrSegments.value.length ? asrSegments.value[asrSegments.value.length - 1] : null
				asrScrollIntoView.value = last ? ('asr-seg-' + last.id) : ''
			})
		} catch (e) {}
	}

	const toU8Exact = (chunk) => {
		if (!chunk) return null
		if (chunk instanceof Uint8Array) return chunk
		if (chunk.buffer && typeof chunk.byteOffset === 'number' && typeof chunk.byteLength === 'number') {
			return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength)
		}
		if (chunk instanceof ArrayBuffer) return new Uint8Array(chunk)
		return null
	}

	const startAsrSession = () => {
		try {
			asrSessionStartMs = recDurationMs.value || 0
			asrReady = false
			asrPending = []
			asrSeq = 1
			asrStarted = true

			asrPartial.value = ''
			asrPartialPrev = ''
			asrPartialCommittedLen = 0
			try {
				volcAsrClient && volcAsrClient.close()
			} catch (e) {}
			volcAsrClient = null

			const requestId = Date.now().toString(16) + '-' + Math.random().toString(16).slice(2)
			volcAsrClient = new VolcAsrWsClient({
				url: env.VOLC_ASR_WS_URL,
				appKey: env.VOLC_ASR_APP_KEY,
				accessKey: env.VOLC_ASR_ACCESS_KEY,
				resourceId: env.VOLC_ASR_RESOURCE_ID,
				requestId,
				onResult: (obj) => {
					try {
						try {
							const resultObj0 = obj && obj.result && typeof obj.result === 'object' ? obj.result : null
							const text0 = resultObj0 && typeof resultObj0.text === 'string' ? resultObj0.text : ''
							const isFinal0 = !!(resultObj0 && (resultObj0.is_final === true || resultObj0.final === true))
							console.log('[ASR WS] onResult:', {
								text: text0,
								// isFinal: isFinal0,
								// recDurationMs: recDurationMs.value,
								// obj
							})
						} catch (e) {}
						try {
							const resultObj = obj && obj.result && typeof obj.result === 'object' ? obj.result : null
							const utterances = resultObj && Array.isArray(resultObj.utterances) ? resultObj.utterances : null
							if (utterances && utterances.length) {
								asrLastUtterancesPayload = { result: { utterances } }
								if (asrStopPending) {
									appendPlayerUtterances(asrLastUtterancesPayload)
									asrStopPending = false
								}
							}
						} catch (e) {}
						const text = obj && obj.result && obj.result.text ? obj.result.text : ''
						const isFinal = obj && obj.result && (obj.result.is_final === true || obj.result.final === true)
						if (text) {
							if (isFinal) {
								let append = text

								try {
									console.log('[ASR WS] result(final):', {
										text,
										recDurationMs: recDurationMs.value,
										asrPartialCommittedLen,
										asrPartialPrev
									})
								} catch (e) {}

								try {
									if (asrPartialCommittedLen > 0 && asrPartialPrev) {
										const committedPrefix = asrPartialPrev.slice(0, asrPartialCommittedLen)
										if (committedPrefix && text.startsWith(committedPrefix)) {
											append = text.slice(committedPrefix.length)
										}
									}
								} catch (e) {}
								try {
									console.log('[ASR WS] final append:', {
										append,
										appendLen: append ? append.length : 0,
										recDurationMs: recDurationMs.value
									})
								} catch (e) {}
								if (append) {
									asrText.value += append
									segmentTextBuf += append
									ingestAsrFinalText(append, recDurationMs.value, false)
								}
								asrPartialPrev = ''
								asrPartialCommittedLen = 0
								asrPartial.value = ''
								try {
									let displayText = ''
									subtitleRef.value && subtitleRef.value.setCurrentText && subtitleRef.value.setCurrentText(displayText)
								} catch (e) {}
							} else {
								asrPartial.value = text
								try {
									console.log('[ASR WS] result(partial):', {
										text,
										recDurationMs: recDurationMs.value
									})
								} catch (e) {}
								try {
									let displayText = text || ''
									if (asrPartialCommittedLen > 0 && asrPartialPrev) {
										const committedPrefix = asrPartialPrev.slice(0, asrPartialCommittedLen)
										if (committedPrefix && displayText.startsWith(committedPrefix)) {
											displayText = displayText.slice(committedPrefix.length)
										}
									}
									subtitleRef.value && subtitleRef.value.setCurrentText && subtitleRef.value.setCurrentText(displayText)
								} catch (e) {}
								try {
									const prev = asrPartialPrev || ''
									const cur = text || ''
									const maxLen = Math.min(prev.length, cur.length)

									let common = 0
									while (common < maxLen && prev[common] === cur[common]) common++
									if (common > asrPartialCommittedLen) {
										try {
											const delta = cur.slice(asrPartialCommittedLen, common)
											// console.log('[ASR WS] result(partial):', {
											// 	text: cur,
											// 	prev,
											// 	common,
											// 	committedFrom: asrPartialCommittedLen,
											// 	delta,
											// 	deltaLen: delta ? delta.length : 0,
											// 	recDurationMs: recDurationMs.value
											// })
											if (delta) {
												asrText.value += delta
												segmentTextBuf += delta
												ingestAsrFinalText(delta, recDurationMs.value, false)
											}
											asrPartialCommittedLen = common
										} catch (e) {}
									}
									asrPartialPrev = cur
								} catch (e) {}
								nextTick(() => {
									asrScrollIntoView.value = 'asr-seg-partial'
								})
							}
						}
					} catch (e) {}
				},
				onError: (e) => {
					console.error('ASR error:', e)
				}
			})
			volcAsrClient.connect().then(async () => {
				const initReq = {
					user: { uid: requestId },
					audio: {
						format: 'pcm',
						rate: 16000,
						bits: 16,
						channel: 1,
						codec: 'raw',
						enable_punc: true,
						enable_ddc: true,
						result_type: 'single'
					}
				}
				await volcAsrClient.sendInit(initReq, asrSeq++)
				asrReady = true
				try {
					if (volcAsrClient && volcAsrClient.socketOpen && asrPending && asrPending.length) {
						const pending = asrPending
						asrPending = []
						for (let i = 0; i < pending.length; i++) {
							volcAsrClient.sendAudio(pending[i], asrSeq++, false).catch(() => {})
						}
					}
				} catch (e) {}
			}).catch((e) => {
				console.error('ASR connect/init failed:', e)
			})
		} catch (e) {
			console.error('ASR start failed:', e)
		}
	}

	class VolcAsrWsClient {
		static utf8Encode(str) {
			const s = unescape(encodeURIComponent(str))
			const u8 = new Uint8Array(s.length)
			for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i)
			return u8
		}
		static utf8Decode(u8) {
			let s = ''
			for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i])
			return decodeURIComponent(escape(s))
		}

		constructor(config = {}) {
			this.url = config.url
			this.appKey = config.appKey
			this.accessKey = config.accessKey
			this.resourceId = config.resourceId
			this.requestId = config.requestId
			this.onResult = config.onResult || (() => {})
			this.onError = config.onError || (() => {})
			this.socketOpen = false
			this.socketTask = null
			this.closed = false
			this.lastError = null
		}

		_generateHeader(messageType, flags, serialMethod, compressionType) {
			const PROTOCOL_VERSION = 0b0001
			const headerSize = 0b0001
			const reserved = 0x00
			const header = new Uint8Array(4)
			header[0] = (PROTOCOL_VERSION << 4) | headerSize
			header[1] = (messageType << 4) | flags
			header[2] = (serialMethod << 4) | compressionType
			header[3] = reserved
			return header
		}

		_int32BE(num) {
			const buf = new ArrayBuffer(4)
			new DataView(buf).setInt32(0, num, false)
			return new Uint8Array(buf)
		}

		_uint32BE(num) {
			const buf = new ArrayBuffer(4)
			new DataView(buf).setUint32(0, num >>> 0, false)
			return new Uint8Array(buf)
		}

		_concatBytes(...chunks) {
			let total = 0
			for (const c of chunks) total += c.byteLength
			const out = new Uint8Array(total)
			let offset = 0
			for (const c of chunks) {
				out.set(c, offset)
				offset += c.byteLength
			}
			return out
		}

		_parseServerResponse(arrayBuffer) {
			const u8 = new Uint8Array(arrayBuffer)
			if (u8.length < 4) return null
			const headerSize = u8[0] & 0x0f
			const messageType = u8[1] >> 4
			const flags = u8[1] & 0x0f
			const serialMethod = u8[2] >> 4
			const compressionType = u8[2] & 0x0f
			let payload = u8.slice(headerSize * 4)

			const hasSeq = (flags & 0x01) === 0x01
			const isLast = (flags & 0x02) === 0x02
			let seq = null
			if (hasSeq && payload.length >= 4) {
				seq = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getInt32(0, false)
				payload = payload.slice(4)
			}

			const FULL_SERVER_RESPONSE = 0b1001
			const SERVER_ACK = 0b1011
			const SERVER_ERROR_RESPONSE = 0b1111

			let payloadSize = null
			let payloadMsgBytes = null

			if (messageType === FULL_SERVER_RESPONSE) {
				if (payload.length < 4) return { messageType, seq, isLast }
				payloadSize = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getUint32(0, false)
				payloadMsgBytes = payload.slice(4)
			} else if (messageType === SERVER_ACK) {
				if (payload.length < 4) return { messageType, seq, isLast }
				const ackSeq = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getInt32(0, false)
				let size = null
				let msg = null
				if (payload.length >= 8) {
					size = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getUint32(4, false)
					msg = payload.slice(8)
				}
				return { messageType, seq, ackSeq, payloadSize: size, payloadMsgBytes: msg, serialMethod, compressionType, isLast }
			} else if (messageType === SERVER_ERROR_RESPONSE) {
				if (payload.length < 8) return { messageType, seq, isLast }
				const code = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getUint32(0, false)
				payloadSize = new DataView(payload.buffer, payload.byteOffset, payload.byteLength).getUint32(4, false)
				payloadMsgBytes = payload.slice(8)
				return { messageType, seq, code, payloadSize, payloadMsgBytes, serialMethod, compressionType, isLast }
			}

			return { messageType, seq, payloadSize, payloadMsgBytes, serialMethod, compressionType, isLast }
		}

		_decodePayload(payloadMsgBytes, serialMethod, compressionType) {
			if (!payloadMsgBytes) return null
			let bytes = payloadMsgBytes
			if (compressionType === 0b0001) {
				try {
					bytes = pako.ungzip(bytes)
				} catch (e) {
					this.onError(new Error('ASR payload ungzip failed: ' + (e && e.message ? e.message : e)))
					return null
				}
			}
			if (serialMethod === 0b0001) {
				try {
					const str = VolcAsrWsClient.utf8Decode(bytes)
					return JSON.parse(str)
				} catch (e) {
					this.onError(new Error('ASR payload json parse failed: ' + (e && e.message ? e.message : e)))
					return null
				}
			}
			return bytes
		}

		async connect() {
			return new Promise((resolve, reject) => {
				this.closed = false
				this.socketOpen = false
				this.lastError = null
				this.socketTask = null
				let settled = false
				const seenSeq = new Set()
				try {
					console.log('[ASR WS] connect start:', this.url)
				} catch (e) {}

				const settleReject = (err) => {
					if (settled) return
					settled = true
					reject(err)
				}
				const settleResolve = () => {
					if (settled) return
					settled = true
					resolve(true)
				}

				function handleOpen(ctx) {
					ctx.socketOpen = true
					settleResolve()
				}
				function handleError(ctx, err) {
					ctx.lastError = err
					ctx.socketOpen = false
					if (!ctx.closed) settleReject(err)
					ctx.onError(err)
				}
				function handleClose(ctx) {
					ctx.socketOpen = false
				}
				function handleMessage(ctx, res, logPrefix) {
					try {
						const data = res.data
						if (!(data instanceof ArrayBuffer)) return
						const parsed = ctx._parseServerResponse(data)
						if (!parsed) return
						try {
							if (parsed.seq !== null && parsed.seq !== undefined) {
								if (seenSeq.has(parsed.seq)) return
								seenSeq.add(parsed.seq)
								if (seenSeq.size > 100) seenSeq.clear()
							}
						} catch (e) {}
						if (parsed.messageType === 0b1111) {
							const errPayload = ctx._decodePayload(parsed.payloadMsgBytes, parsed.serialMethod, parsed.compressionType)
							ctx.onError(new Error('ASR server error: ' + JSON.stringify(errPayload || parsed)))
							return
						}
						const payloadObj = ctx._decodePayload(parsed.payloadMsgBytes, parsed.serialMethod, parsed.compressionType)
						try { console.log(logPrefix, { parsed, payloadObj }) } catch (e) {}
						if (payloadObj) ctx.onResult(payloadObj)
					} catch (e) {
						ctx.onError(e)
					}
				}

				try {
					uni.offSocketOpen()
					uni.offSocketMessage()
					uni.offSocketError()
					uni.offSocketClose()
				} catch (e) {}

				uni.onSocketOpen(() => {
					handleOpen(this)
				})
				uni.onSocketError((err) => {
					handleError(this, err)
				})
				uni.onSocketClose(() => {
					handleClose(this)
				})
				uni.onSocketMessage((res) => handleMessage(this, res, '[ASR WS] recv:'))

				let task = null
				try {
					task = uni.connectSocket({
						url: this.url,
						header: {
							'X-Api-Resource-Id': this.resourceId,
							'X-Api-Access-Key': this.accessKey,
							'X-Api-App-Key': this.appKey,
							'X-Api-Request-Id': this.requestId
						},
						success: () => {
							try { console.log('[ASR WS] connectSocket success') } catch (e) {}
						},
						fail: (err) => settleReject(err)
					})
				} catch (e) {
					settleReject(e)
					return
				}
				try { console.log('[ASR WS] socketTask:', !!task) } catch (e) {}
				this.socketTask = task || null
				if (this.socketTask && typeof this.socketTask.onOpen === 'function') {
					this.socketTask.onOpen(() => {
						try { console.log('[ASR WS] socketTask.onOpen') } catch (e) {}
						handleOpen(this)
					})
					this.socketTask.onError((err) => {
						try { console.log('[ASR WS] socketTask.onError:', err) } catch (e) {}
						handleError(this, err)
					})
					this.socketTask.onClose(() => {
						try { console.log('[ASR WS] socketTask.onClose') } catch (e) {}
						handleClose(this)
					})
					this.socketTask.onMessage((res) => handleMessage(this, res, '[ASR WS] recv(socketTask):'))
				}

				setTimeout(() => {
					if (!this.socketOpen && !this.closed && !settled) {
						try { console.log('[ASR WS] connect timeout:', this.url) } catch (e) {}
						settleReject(new Error('ASR WebSocket connect timeout'))
					}
				}, 10000)
			})
		}

		sendBinary(u8) {
			return new Promise((resolve, reject) => {
				if (!this.socketOpen) return reject(new Error('ASR socket not open'))
				const ab = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength)
				if (this.socketTask && typeof this.socketTask.send === 'function') {
					this.socketTask.send({
						data: ab,
						success: () => resolve(),
						fail: (err) => reject(err)
					})
					return
				}
				uni.sendSocketMessage({
					data: ab,
					success: () => resolve(),
					fail: (err) => reject(err)
				})
			})
		}

		async sendInit(requestJson, seq) {
			const FULL_CLIENT_REQUEST = 0b0001
			const POS_SEQUENCE = 0b0001
			const JSON_METHOD = 0b0001
			const GZIP = 0b0001

			const raw = VolcAsrWsClient.utf8Encode(JSON.stringify(requestJson))
			const payload = pako.gzip(raw)
			const header = this._generateHeader(FULL_CLIENT_REQUEST, POS_SEQUENCE, JSON_METHOD, GZIP)
			const before = this._int32BE(seq)
			const size = this._uint32BE(payload.byteLength)
			const body = this._concatBytes(header, before, size, payload)
			await this.sendBinary(body)
		}

		async sendAudio(audioBytes, seq, isLast) {
			const AUDIO_ONLY_REQUEST = 0b0010
			const POS_SEQUENCE = 0b0001
			const NEG_WITH_SEQUENCE = 0b0011
			const NO_SERIALIZATION = 0b0000
			const GZIP = 0b0001

			const payload = pako.gzip(audioBytes)
			const flags = isLast ? NEG_WITH_SEQUENCE : POS_SEQUENCE
			const header = this._generateHeader(AUDIO_ONLY_REQUEST, flags, NO_SERIALIZATION, GZIP)
			const sendSeq = isLast ? (-Math.abs(seq || 0)) : (seq || 0)
			const before = this._int32BE(sendSeq)
			const size = this._uint32BE(payload.byteLength)
			const body = this._concatBytes(header, before, size, payload)
			await this.sendBinary(body)
		}

		close() {
			// Idempotent close: in WeChat mini-program, calling closeSocket without a task may throw
			if (this.closed) return
			this.closed = true
			const task = this.socketTask
			const wasOpen = !!this.socketOpen
			// Clear state first to avoid double-close races from multiple call sites
			this.socketOpen = false
			this.socketTask = null
			try {
				if (task && typeof task.close === 'function') {
					task.close({
						success: () => {},
						fail: () => {}
					})
				} else if (wasOpen) {
					uni.closeSocket({
						success: () => {},
						fail: () => {}
					})
				}
			} catch (e) {}
		}
	}

	const closeUploadLimitDialog = () => {
		uploadLimitDialog.value && uploadLimitDialog.value.close()
	}

	const goToVipPage = () => {
		closeUploadLimitDialog()
		uni.navigateTo({
			url: '/pages/vip/index'
		})
	}

	// 清理临时录音文件（彻底清理所有音频临时文件）
	const cleanupTempFiles = () => {
		const fs = uni.getFileSystemManager();
		const userDataPath = typeof wx !== 'undefined' && wx.env ? wx.env.USER_DATA_PATH : (uni.env && uni.env.USER_DATA_PATH ? uni.env.USER_DATA_PATH : '');
		
		// 清理当前引用的文件
		if (tempShareFilePath.value) {
			try {
				fs.unlinkSync(tempShareFilePath.value);
			} catch (err) { }
			tempShareFilePath.value = null;
		}
		
		// 彻底清理所有音频临时文件
		try {
			const files = fs.readdirSync(userDataPath);
			for (const file of files) {
				const lowerFile = file.toLowerCase();
				if (lowerFile.endsWith('.mp3') || 
					lowerFile.endsWith('.wav') || 
					lowerFile.endsWith('.pcm') ||
					file.startsWith('rec_') || 
					file.startsWith('recordapp-')) {
					try {
						fs.unlinkSync(userDataPath + '/' + file);
					} catch (e) { }
				}
			}
		} catch (e) { }
	}

	onShareAppMessage(() => {
		return {
			title: '邀请你注册 会议听悟',
			path: `/pages/invite/index?from=upload&inviterUserId=${encodeURIComponent(userStore.userId || '')}`,
			imageUrl: '/static/image/invite.jpg'
		}
	})

	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		try {
			const res = await uni.getSystemInfo();
			// 获取状态栏高度（刘海高度）
			const statusBarHeight = res.statusBarHeight;
			// 标准导航栏高度，一般为 44px（iOS）或 48px（Android）
			const defaultNavBarHeight = res.platform === 'ios' ? 54 : 58;
			// 计算自定义导航栏的高度
			navBarHeight.value = statusBarHeight + defaultNavBarHeight;
		} catch (error) {
			console.error('获取设备信息失败:', error);
		}
		vue3This.isMounted = true;
		RecordApp.UniPageOnShow(vue3This); //onShow可能比mounted先执行，页面准备好了时再执行一次
		popup.value.open()
		if (!recordStore.isRecording) {
			nextTick(() => {
				setTimeout(() => {
					recReq();
					recStart()
				}, 500); // 适当延迟，确保 Canvas 加载完成
			});
		}
	});
	onUnmounted(() => {
		// 停止播放器
		vue3This.$refs.player?.playStop();
		try {
			volcAsrClient && volcAsrClient.close()
			volcAsrClient = null
		} catch (e) {}
		cancelRecording(); // 使用 cancelRecording 确保资源完全释放
	});
	onShow(() => {
		reclog("onShow");
		if (vue3This.isMounted) RecordApp.UniPageOnShow(vue3This);
		drawCanvas(vue3This, (view) => {})
		if (isLeave.value) {
			alertDialogStop.value.open()
		}
	});

	// 监听小程序进入后台
	onHide(() => {
		// 只有在录音进行中时才标记离开，录音完成后不需要提示
		if (recordStore.isRecording && !showPlayer.value) {
			isLeave.value = true
			recPause()
		}
	})

	// 开启拦截的方法
	const enableIntercept = () => {
	uni.enableAlertBeforeUnload({
		message: '您有未保存的内容，确定要离开吗？',
		success: async() => {
			// 停止播放器
			vue3This.$refs.player?.playStop();
			try {
				volcAsrClient && volcAsrClient.close()
				volcAsrClient = null
			} catch (e) {}
			await cancelRecording()
			await recordStore.cancelRecording();
			// 清理临时文件
			cleanupTempFiles();
			// uni.showToast({
			// 	title: '取消成功',
			// 	duration: 2000
			// });
		}
	});
	};

	// 关闭拦截的方法
	const disableIntercept = () => {
	uni.disableAlertBeforeUnload();
	};

	onLoad((options) => {
		fromType.value = options.type
		// 页面加载时开启
  		enableIntercept();
	})

	const gotoTaskPage = () => {
		// 停止播放器
		vue3This.$refs.player?.playStop();
		let url = null
		if (fromType.value == 'list') {
			url = '/pages/list/index'
		} else {
			url = '/pages/home/index'
		}
		uni.switchTab({
			url: url,
			// success: () => {
			// 	// 确保页面切换完成后再触发事件
			// 	setTimeout(() => {
			// 		uni.$emit('refreshList', true);
			// 		uni.$emit('refreshHomeList', true);
			// 	}, 300); // 适当延迟确保 onShow 已执行
			// }
		});
	}

	const getList = async () => {
		const res = await listAiTask({
			pageNum: 1,
			pageSize: 2,
			userId: userStore.userId,
      teamId: getCurrentTeamId()? getCurrentTeamId():'',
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

	const showRecordStartError = (err) => {
		try {
			const raw = (err && (err.errMsg || err.message || err.msg)) ? (err.errMsg || err.message || err.msg) : String(err || '')
			const msg = (raw || '').trim()
			const lower = msg.toLowerCase()

			const safeNavigateBack = () => {
				try {
					uni.navigateBack({
						delta: 1,
						fail: () => {
							try {
								uni.switchTab({ url: '/pages/home/index' })
							} catch (e) {}
						}
					})
				} catch (e) {}
			}

			const canOpenSetting = typeof wx !== 'undefined' && wx && typeof wx.openSetting === 'function'

			const isPermissionDenied = lower.includes('notallowed') || lower.includes('permission') || lower.includes('denied') || lower.includes('user not allow') || msg.includes('未授权') || msg.includes('拒绝')
			const isNoDevice = lower.includes('notfound') || lower.includes('device not found') || lower.includes('no such device') || msg.includes('无麦克风') || msg.includes('没有麦克风') || msg.includes('未检测到') || msg.includes('找不到设备')
			const isDeviceBusyOrBroken = lower.includes('notreadable') || lower.includes('device busy') || msg.includes('占用') || msg.includes('被占用') || msg.includes('异常')

			if (isPermissionDenied) {
				uni.showModal({
					title: '需要麦克风权限',
					content: '请在系统/小程序设置中允许访问麦克风后再开始录音。',
					confirmText: canOpenSetting ? '去设置' : '知道了',
					showCancel: false,
					success: () => {
						try {
							if (canOpenSetting) wx.openSetting()
						} catch (e) {
						}
						safeNavigateBack()
					},
					complete: () => {
						safeNavigateBack()
					}
				})
				return
			}

			if (isNoDevice) {
				uni.showModal({
					title: '未检测到录音设备',
					content: '当前未检测到麦克风或录音设备不可用，请检查是否连接了可用的录音设备后重试。',
					showCancel: false,
					success: () => {
						safeNavigateBack()
					},
					complete: () => {
						safeNavigateBack()
					}
				})
				return
			}

			if (isDeviceBusyOrBroken) {
				uni.showModal({
					title: '麦克风不可用',
					content: '麦克风可能被其他应用占用或设备异常，请关闭占用麦克风的应用/重新插拔设备后重试。',
					showCancel: false,
					success: () => {
						safeNavigateBack()
					},
					complete: () => {
						safeNavigateBack()
					}
				})
				return
			}

			uni.showToast({
				title: msg ? ('启动录音失败：' + msg) : '启动录音失败，请重试',
				icon: 'none'
			})
			setTimeout(() => {
				safeNavigateBack()
			}, 1500)
		} catch (e) {
			uni.showToast({
				title: '启动录音失败，请重试',
				icon: 'none'
			})
			setTimeout(() => {
				try {
					uni.navigateBack({ delta: 1 })
				} catch (e) {}
			}, 1500)
		}
	}

	var recStart = async () => {
		// 防止重复点击
		if (isProcessing.value || recordStore.isRecording) return
		isProcessing.value = true
		
		try {
			vue3This.$refs.player?.setPlayBytes(null);
			showPlayer.value = false
			asrText.value = ''
			asrPartial.value = ''
			asrSegments.value = []
			playSubtitles.value = []
			asrScrollIntoView.value = ''
			asrSentenceBuf = ''
			asrPartialPrev = ''
			asrPartialCommittedLen = 0
			segmentStartMs = 0
			segmentTextBuf = ''
			subtitleRef.value && subtitleRef.value.clear && subtitleRef.value.clear()
			asrPending = []
			
			// 开始新录音前清理旧的临时文件
			cleanupTempFiles();

			// 提前启动 ASR 连接与 init，避免服务端 8s 等不到第一包音频导致 session 结束
			startAsrSession()
			
			// 在微信小程序中调用
			// await recordStore.startRecording();
			// upName.value = `${strFormatMonthTime(Date.now())} 录音.wav`;
			// popup.value.close()
			setTimeout(() => {
				popup.value.close()
			}, 500)
			uni.setKeepScreenOn({
				keepScreenOn: true
			})
			await startRecordingWithVisualization(vue3This, {
				sampleRate: 16000,
				bitRate: 16
			}, (buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) => {
				recDurationMs.value = duration
				try {
					if (volcAsrClient && volcAsrClient.socketOpen && buffers && buffers.length) {
						if (asrBufferIdx > newBufferIdx) asrBufferIdx = 0
						for (let i = asrBufferIdx; i < newBufferIdx; i++) {
							const chunk = buffers[i]
							if (!chunk) continue
							const u8 = toU8Exact(chunk)
							if (!u8) continue
							if (asrReady) {
								volcAsrClient.sendAudio(u8, asrSeq++, false).catch(() => {})
							} else {
								asrPending.push(u8)
								if (asrPending.length > ASR_PENDING_MAX) asrPending.shift()
							}
						}
						asrBufferIdx = newBufferIdx
					}
				} catch (e) {}

				recordStore.startRecording(RecordApp.GetCurrentRecOrNull()); // 存储录音实例
				recordStore.duration = duration
				recpowert.value = formatTime(duration, 1);
				
				// 检查是否达到最大录音时长（2.5小时）
				if (duration >= MAX_RECORDING_DURATION) {
					// 自动停止录音
					recStop();
					uni.showModal({
						title: '录音已结束',
						content: '已达到最大录音时长（2.5小时），请上传录音文件',
						showCancel: false,
						confirmText: '去上传'
					});
				}
			});
		} catch (e) {
			console.error('启动录音失败:', e)
			showRecordStartError(e)
		} finally {
			isProcessing.value = false
		}
	}

	// 上传解析文件
	const recUploadLast = async (arrayBuffer) => {
		recpowert.value = ''
		const fs = uni.getFileSystemManager();
		const userDataPath = typeof wx !== 'undefined' && wx.env ? wx.env.USER_DATA_PATH : (uni.env && uni.env.USER_DATA_PATH ? uni.env.USER_DATA_PATH : '');
		
		// 清理所有音频临时文件，避免存储空间满
		try {
			const files = fs.readdirSync(userDataPath);
			for (const file of files) {
				if (file === 'miniprogramLog') continue;
				const lowerFile = file.toLowerCase();
				const shouldDelete = lowerFile.endsWith('.mp3') || 
					lowerFile.endsWith('.wav') || 
					lowerFile.endsWith('.pcm') ||
					file.startsWith('rec_') || 
					file.startsWith('recordapp-');
				if (shouldDelete) {
					try { fs.unlinkSync(userDataPath + '/' + file); } catch (e) { }
				}
			}
		} catch (e) { }
		
		// 将 ArrayBuffer 转换为临时文件路径
		const tempFilePath = await new Promise((resolve, reject) => {
			const fullPath = userDataPath + '/rec_' + Date.now() + '.mp3';
			fs.writeFile({
				filePath: fullPath,
				data: arrayBuffer,
				success: () => resolve(fullPath),
				fail: (res) => reject(new Error(res.errMsg || '写入文件失败'))
			});
		});
		tempShareFilePath.value = tempFilePath
	};

	// 选择语言类型
	const selectLanguage = (type) => {
		if (!isUploading.value) {
			languageType.value = type
		}
	}
	
	// 手动上传
	const handleUpload = async () => {
		if (isUploading.value) return
		if (!tempShareFilePath.value) {
			uni.showToast({
				title: '没有可上传的录音文件',
				icon: 'none'
			})
			return
		}
		
		// 检查每日上传次数限制
		const canUpload = await checkUploadLimit()
		if (!canUpload) {
			return
		}
		
		isUploading.value = true
		try {
			await upLoadVedioFile(tempShareFilePath.value, recordStore.upName)
			// 上传成功后清除文件路径，防止重复上传
			tempShareFilePath.value = null
		} catch (error) {
			// 上传失败时保留文件路径，允许重试
			console.error('上传失败:', error)
		} finally {
			isUploading.value = false
		}
	}
	
	// 检查上传次数限制
	const checkUploadLimit = async () => {
		try {
			const res = await checkDailyUploadLimit()
			if (res.data.code === 200) {
				const data = res.data.data
				if (data.canUpload === false) {
					uploadLimitDialogContent.value = data.message || `您今日已上传${data.todayCount}次，已达到每日上传次数上限（${data.dailyLimit}次）。您可以通过邀请新用户来增加上传次数，购买会员可无限制使用，或等到明天再试。`
					uploadLimitDialog.value && uploadLimitDialog.value.open()
					return false
				}
				return true
			} else {
				console.error('检查上传次数失败:', res.data.msg)
				return true
			}
		} catch (error) {
			console.error('检查上传次数异常:', error)
			return true
		}
	}
	
	// Minio分片上传类
	class MinioMultipartUploader {
		constructor(config = {}) {
			this.baseURL = config.baseURL || '';
			this.partSize = config.partSize || 10 * 1024 * 1024;
			this.concurrency = config.concurrency || 5;
			this.onProgress = config.onProgress || (() => {});
			this.onError = config.onError || console.error;
			this.token = config.token || '';
			this.clientId = config.clientId || '';
		}
		
		async calculateOptimalSettings(fileSize) {
			const targetParts = 6;
			const networkSpeed = 300;
			return { targetParts, networkSpeed };
		}
		
		async uploadFile(file) {
			const initData = await this.initiateMultipartUpload(file);
			const parts = await this.uploadAllParts(file, initData);
			await this.completeMultipartUpload(initData, parts);
			return {
				...initData,
				taskId: this.taskId || (initData && initData.taskId)
			};
		}
		
		async initiateMultipartUpload(file) {
			const settings = await this.calculateOptimalSettings(file.size);
			
			const fileName = file && file.name ? file.name : '';
			const fileSize = file && typeof file.size === 'number' ? file.size : '';
			const targetParts = settings && settings.targetParts ? settings.targetParts : '';
			const url = `${this.baseURL}/business/meeting/initiateMultipartUpload` +
				`?fileName=${encodeURIComponent(fileName)}` +
				`&fileSize=${encodeURIComponent(fileSize)}` +
				`&targetParts=${encodeURIComponent(targetParts)}` +
				`&teamId=${getCurrentTeamId()?getCurrentTeamId():''}`;

			const response = await new Promise((resolve, reject) => {
				uni.request({
					url,
					method: 'POST',
					header: {
						'Authorization': 'Bearer ' + this.token,
						'clientid': this.clientId
					},
					data: {},
					success: (res) => resolve(res),
					fail: (err) => reject(err)
				});
			});

			const result = response.data;
			if (result.code !== 200) {
				throw new Error(result.msg || '初始化失败');
			}

			const data = result.data;
			this.partSize = data.partSize;
			this.concurrency = data.totalParts;
			this.taskId = data && data.taskId ? data.taskId : null

			if (this.onAnalysis) {
				this.onAnalysis({
					networkSpeed: settings.networkSpeed,
					targetParts: settings.targetParts,
					partSize: data.partSize,
					estimatedParts: data.totalParts,
					concurrency: data.totalParts
				});
			}

			return data;
		}

		async readFile(filePath) {
			return new Promise((resolve, reject) => {
				const fs = uni.getFileSystemManager();
				fs.readFile({
					filePath: filePath,
					success: (res) => {
						resolve(res.data);
					},
					fail: (err) => {
						reject(new Error('读取文件失败: ' + err.errMsg));
					}
				});
			});
		}

		async uploadAllParts(file, initData) {
			const { partUrls, totalParts } = initData;
			const parts = new Array(totalParts);
			let uploadedSize = 0;
			const startTime = Date.now();

			// 读取文件内容
			const fileContent = await this.readFile(file.path);

			// 并行分片上传
			for (let i = 0; i < totalParts; i += this.concurrency) {
				const batch = [];
				
				for (let j = 0; j < this.concurrency && i + j < totalParts; j++) {
					const index = i + j;
					const partNumber = index + 1;
					const start = index * this.partSize;
					const end = Math.min(start + this.partSize, file.size);
					const chunk = fileContent.slice(start, end);

					batch.push(
						this.uploadPart(chunk, partUrls[index].uploadUrl, partNumber)
							.then(etag => {
								parts[index] = `${partNumber}:${etag}`;
								
								uploadedSize += chunk.byteLength;
								const progress = Math.round((uploadedSize / file.size) * 100);
								const elapsed = (Date.now() - startTime) / 1000;
								const speed = uploadedSize / elapsed / 1024 / 1024;
								
								this.onProgress(progress, partNumber, totalParts, speed, uploadedSize);
							})
					);
				}
				
				await Promise.all(batch);
			}

			return parts;
		}
		
		async uploadPart(chunk, uploadUrl, partNumber, retries = 3) {
			for (let attempt = 1; attempt <= retries; attempt++) {
				try {
					const response = await new Promise((resolve, reject) => {
						uni.request({
							url: uploadUrl,
							method: 'PUT',
							data: chunk,
							header: {
								'Content-Type': 'application/octet-stream'
							},
							dataType: 'text',
							timeout: 120000, // 2分钟超时，大文件需要更长时间
							success: (res) => resolve(res),
							fail: (err) => reject(err)
						});
					});

					if (response.statusCode !== 200) {
						throw new Error(`HTTP ${response.statusCode}`);
					}

					// 从响应头获取ETag并去除双引号
					const etag = response.header.ETag || response.header.etag || '';
					return etag.replace(/"/g, '');
					
				} catch (error) {
					console.error(`分片${partNumber}上传失败(尝试${attempt}/${retries}):`, error.message);
					if (attempt < retries) {
						const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
						await new Promise(resolve => setTimeout(resolve, delay));
					} else {
						throw new Error(`分片${partNumber}上传失败: ${error.message}`);
					}
				}
			}
		}
		
		async completeMultipartUpload(initData, parts) {
			console.log('开始调用 completeMultipartUpload, taskId:', initData.taskId, ', parts数量:', parts.length);
			const formData = {
				taskId: initData.taskId,
				uploadId: initData.uploadId,
				objectKey: initData.objectKey,
				languageType: languageType.value,
				parts: parts.join(','),
				isOpenDistinguishRoles:true
			};
			return new Promise((resolve, reject) => {
				uni.request({
					url: `${this.baseURL}/business/meeting/completeMultipartUpload`,
					method: 'POST',
					data: formData,
					header: {
						'Authorization': `Bearer ${this.token}`,
						'clientid': this.clientId
					},
					timeout: 60000,
					success: (res) => {
						if (res.data.code === 200) {
							resolve(res.data.data);
						} else {
							reject(new Error(res.data.msg || '完成上传失败'));
						}
					},
					fail: (err) => reject(err)
				});
			});
		}
	}
	
	const upLoadVedioFile = async (val, name) => {
		try {
			uni.showLoading({
				title: '上传中...'
			});
			
			// 获取文件信息
			const fileInfo = await new Promise((resolve, reject) => {
				uni.getFileInfo({
					filePath: val,
					success: resolve,
					fail: reject
				});
			});
			
			const file = {
				path: val,
				name: name,
				size: fileInfo.size
			};
			
			// 创建上传器
			const uploader = new MinioMultipartUploader({
				baseURL: env.baseURL,
				token: userStore.userInfo.token,
				clientId: env.VITE_APP_CLIENT_ID,
				onProgress: (progress) => {
					uni.showLoading({
						title: `上传中 ${progress}%`
					});
				},
				onError: (error) => {
					console.error('上传错误:', error);
				}
			});
			
			// 执行上传
			const initData = await uploader.uploadFile(file);
			const uploadTaskId = uploader && uploader.taskId ? uploader.taskId : (initData && initData.taskId ? initData.taskId : null)
			await uploadMeetingSegmentsBySubtitles(uploadTaskId)
			
			uni.hideLoading();
			stillUp.value = '0';
			
			// 上传成功后清理临时文件
			cleanupTempFiles();
			
			// 设置需要刷新标记
			uni.setStorageSync('needRefreshList', true);
			uni.setStorageSync('needRefreshHome', true);
			
			// 上传成功后直接跳转
			uni.showToast({
				title: '上传成功',
				icon: 'success',
				duration: 1500
			});
			
			if (fromType.value === 'list') {
				uni.switchTab({
					url: '/pages/list/index'
				});
			} else {
				uni.switchTab({
					url: '/pages/home/index'
				});
			}
			
		} catch (error) {
			console.error('上传失败:', error);
			uni.hideLoading();
			stillUp.value = '0';
			recordStore.upName = null;
			
			uni.showToast({
				title: error.message || '上传失败，请重试',
				icon: 'none'
			});
			// 抛出错误让调用方知道上传失败
			throw error;
		}
	}
	
	var recStop = async () => {
		// 防止重复点击
		if (isProcessing.value) return
		isProcessing.value = true
		// 提交完成后解除拦截
  		disableIntercept();

		try {
			if (asrPartial.value) {
				const tail = asrPartialCommittedLen > 0 ? (asrPartial.value || '').slice(asrPartialCommittedLen) : asrPartial.value
				if (tail) {
					asrText.value += tail
					segmentTextBuf += tail
					ingestAsrFinalText(tail, recDurationMs.value, true)
				}
				asrPartial.value = ''
				asrPartialPrev = ''
				asrPartialCommittedLen = 0
			}
		} catch (e) {}
		commitSegment(recDurationMs.value)
		
		try {
			asrStopPending = true
			if (asrLastUtterancesPayload) {
				appendPlayerUtterances(asrLastUtterancesPayload)
				asrLastUtterancesPayload = null
				asrStopPending = false
			}
		} catch (e) {}
		
		try {
			if (volcAsrClient && volcAsrClient.socketOpen) {
				volcAsrClient.sendAudio(new Uint8Array(0), asrSeq++, true).catch(() => {})
			}
		} catch (e) {}
		
		reclog("正在结束录音...");
		
		const currentDuration = recordStore.duration || 0
		// 预估 MP3 文件大小: 16kbps * 时长(秒) / 8 / 1024 (KB)
		const estimatedSizeMB = (currentDuration / 1000) * 16 / 8 / 1024
		
		// 显示进度提示
		uni.showLoading({
			title: estimatedSizeMB > 10 ? `处理中(约${estimatedSizeMB.toFixed(1)}MB)...` : '正在处理录音...',
			mask: true
		})
		
		reclog(`录音时长: ${formatTime(currentDuration, false)}, 预估大小: ${estimatedSizeMB.toFixed(1)}MB`)
		
		// 关键优化：移除超时限制，使用轮询等待确保文件生成
		let stopResult = null
		let stopCompleted = false
		let stopError = null
		
		// 启动停止录音（不设超时，确保文件生成）
		stopRecording(
			(aBuf, duration, mime) => {
				stopCompleted = true
				stopResult = { aBuf, duration, mime }
			},
			(errMsg) => {
				stopCompleted = true
				stopError = errMsg
			}
		)
		
		// 轮询等待完成，同时更新进度提示让用户知道还在处理
		const startTime = Date.now()
		const checkInterval = 500
		let progressDots = 0
		
		while (!stopCompleted) {
			await new Promise(resolve => setTimeout(resolve, checkInterval))
			
			const elapsed = Math.floor((Date.now() - startTime) / 1000)
			progressDots = (progressDots + 1) % 4
			const dots = '.'.repeat(progressDots + 1)
			
			// 更新进度提示
			if (estimatedSizeMB > 10) {
				uni.showLoading({ title: `编码中${dots}(${elapsed}s)`, mask: true })
			} else if (elapsed > 5) {
				uni.showLoading({ title: `处理中${dots}(${elapsed}s)`, mask: true })
			}
			
			// 超过10分钟记录警告（但不中断）
			if (elapsed > 600 && elapsed % 60 === 0) {
				reclog(`警告: 录音处理已超过${Math.floor(elapsed / 60)}分钟，仍在等待...`, '#f60')
			}
		}
		
		// 关闭屏幕常亮
		uni.setKeepScreenOn({ keepScreenOn: false })
		
		// 处理错误
		if (stopError) {
			uni.hideLoading()
			reclog(`录音停止失败: ${stopError}`, '#f00')
			uni.showModal({
				title: '提示',
				content: '结束录音失败，请重试'
			})
			isProcessing.value = false
			return
		}

		const aBuf = stopResult && stopResult.aBuf ? stopResult.aBuf : null
		const duration = stopResult && typeof stopResult.duration === 'number' ? stopResult.duration : 0
		const mime = stopResult && stopResult.mime ? stopResult.mime : ''
		
		if (!aBuf || (typeof aBuf.byteLength === 'number' && aBuf.byteLength <= 0)) {
			uni.hideLoading()
			uni.showModal({
				title: '提示',
				content: '未能生成录音文件，请重试或重新录音'
			})
			isProcessing.value = false
			return
		}
		
		const fileSizeMB = aBuf.byteLength / (1024 * 1024)
		reclog(`录音文件生成成功: ${fileSizeMB.toFixed(2)}MB, 耗时: ${Math.floor((Date.now() - startTime) / 1000)}s`)
		
		uni.showLoading({ title: '保存文件中...', mask: true })

		try {
			recordStore.stopRecording(aBuf, duration)
			await recUploadLast(aBuf)
			
			var aBuf_renderjs = "this.audioData"
			var recSet = (RecordApp.GetCurrentRecOrNull() || {
				set: {
					type: "mp3"
				}
			}).set
			
			showPlayer.value = true
			
			if (vue3This.$refs.player) {
				await vue3This.$refs.player.setPlayBytes(aBuf, aBuf_renderjs, duration, mime, recSet, Recorder, recordStore.upName)
			}
			
			uni.hideLoading()
			messageText.value = '录音已完成！请选择语言类型后上传，选择"方言"可自动识别多种地方口音。'
			message.value.open()
			
			// 使用本地缓存标记
			uni.setStorageSync('needRefreshList', true)
			uni.setStorageSync('needRefreshHome', true)
			
		} catch (e) {
			uni.hideLoading()
			console.error('录音后处理失败:', e)
			uni.showModal({
				title: '提示',
				content: '录音保存过程中出现问题，请重试'
			})
		} finally {
			isProcessing.value = false
		}
	}

	// 暂停
	const recPause = () => {
		try {
			if (asrPartial.value) {
				const tail = asrPartialCommittedLen > 0 ? (asrPartial.value || '').slice(asrPartialCommittedLen) : asrPartial.value
				if (tail) {
					asrText.value += tail
					segmentTextBuf += tail
					ingestAsrFinalText(tail, recDurationMs.value, true)
				}
				asrPartial.value = ''
				asrPartialPrev = ''
				asrPartialCommittedLen = 0
			}
		} catch (e) {}
		commitSegment(recDurationMs.value)
		
		try {
			asrStopPending = true
			if (asrLastUtterancesPayload) {
				appendPlayerUtterances(asrLastUtterancesPayload)
				asrLastUtterancesPayload = null
				asrStopPending = false
			}
		} catch (e) {}
		
		try {
			if (volcAsrClient && volcAsrClient.socketOpen) {
				volcAsrClient.sendAudio(new Uint8Array(0), asrSeq++, true).catch(() => {})
			}
		} catch (e) {}
		
		try {
			volcAsrClient && volcAsrClient.close()
			volcAsrClient = null
		} catch (e) {}
		asrReady = false
		asrPending = []
		pauseRecording((aBufData, durationData, mimeData) => {
			recordStore.pauseRecording(aBufData, durationData)
		})
	}

	// 继续
	const recResume = async () => {
		await resumeRecording()
		await recordStore.resumeRecording()
		segmentStartMs = recDurationMs.value || segmentStartMs
		segmentTextBuf = ''
		startAsrSession()
		// await reconnectWaveView(vue3This, (buffers, powerLevel, duration, sampleRate, newBufferIdx,
		// 	asyncEnd) => {
		// 	recpowert.value = formatTime(duration, 1);
		// 	recordStore.duration = duration
		// });
	}

	// 重新录音
	const reRecord = () => {
		// 关闭提示信息
		message.value?.close();
		// 清理临时文件
		cleanupTempFiles();
		// 重置播放器状态
		showPlayer.value = false;
		vue3This.$refs.player?.setPlayBytes(null);
		// 开始新录音
		recStart();
	}

	const cancelRec = () => {
		isShowingDialog.value = true
		// alertDialog.value.open()
		uni.navigateBack()
	}

	const dialogConfirm = async () => {
		// 停止播放器
		vue3This.$refs.player?.playStop();
		try {
			volcAsrClient && volcAsrClient.close()
			volcAsrClient = null
		} catch (e) {}
		await cancelRecording()
		await recordStore.cancelRecording();
		// 清理临时文件
		cleanupTempFiles();
		uni.showToast({
			title: '取消成功',
			duration: 2000
		});
		isShowingDialog.value = false
		setTimeout(() => {
			uni.navigateBack()
		}, 500)
	}

	const dialogStopConfirm = () => {
		isLeave.value = false
		alertDialogStop.value.close()
	}

	const dialogStopClose = () => {
		isLeave.value = false
		alertDialogStop.value.close()
	}

	const dialogClose = () => {
		isShowingDialog.value = false
		alertDialog.value.close()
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
		if (showSS) v += "." + ("00" + ss).substr(-3, 2);
		return v;
	}
</script>

<style>
	.main-container {
		display: flex;
		flex-direction: column;
		height: 100vh;
	}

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

	.asr-box {
		width: 92vw;
		margin: 16px auto 0;
		border-radius: 12px;
		box-sizing: border-box;
		padding: 10px 12px;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.asr-title {
		font-size: 12px;
		color: rgba(17, 17, 17, 0.85);
		margin-bottom: 8px;
	}

	.asr-subtitle {
		height: 22vh;
		max-height: 220px;
	}

	.asr-seg {
		padding: 6px 0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.asr-seg-time {
		font-size: 11px;
		color: rgba(255, 255, 255, 0.6);
		margin-bottom: 2px;
	}

	.asr-seg-text {
		font-size: 16px;
		line-height: 1.55;
		color: rgba(255, 255, 255, 0.96);
		word-break: break-word;
	}

	.asr-seg-partial .asr-seg-text {
		color: rgba(255, 255, 255, 0.7);
	}

	.custom-nav-bar {
		position: relative;
		display: flex;
		align-items: center;
		background-color: #FFFFFF;
		padding-left: 10px;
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
		justify-content: space-between;
		min-height: 0;
		background-color: #fff;
		border-radius: 20px 20px 0 0;
		box-sizing: border-box;
	}
	.record_box {
		margin-top: 20px;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.page-content_bottom {
		width: 100%;
		text-align: center;
		z-index: 20;
		background: rgba(255, 255, 255, 0.96);
		backdrop-filter: blur(8px);
		box-shadow: 0 -10px 24px rgba(0, 0, 0, 0.06);
		margin-bottom: 40rpx;
	}

	.page-content_main {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-items: center;
		margin-top: 30px;
		width: 100%;
		justify-content: space-between;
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
		margin-top: 80px;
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
		background-color: #4f84ff;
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
		line-clamp: 2;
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
		/* margin-top: 80px; */
		margin-top: 0;
	}

	.box {
		width: 120px;
		height: 120px;
		font-size: 10px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.box .line {
		position: absolute;
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border-style: solid;
		border-color: #5c98fb transparent transparent #5c98fb;
		border-width: 2px 2px 0 0;
		animation: animate 3s linear infinite normal;
	}

	.box .lineNew {
		position: absolute;
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border-style: solid;
		border-color: transparent #5c98fb #5c98fb transparent;
		border-width: 0 0 2px 2px;
		animation: animate 3s linear infinite normal;
	}

	.popup-mask {
		position: fixed;
		left: 0;
		top: 0;
		width: 100vw;
		height: 100vh;
		background: rgba(0, 0, 0, 0.5);
		z-index: 999;
	}

	.popup-dialog {
		width: 300px;
		margin: 200px auto;
		background: white;
		border-radius: 10px;
		padding: 20px;
	}

	@keyframes animate {
		to {
			transform: rotate(1turn);
		}
	}

	::v-deep .uni-file-picker {
		display: none !important;
	}

	::v-deep .uni-popup-message__box {
		margin-top: 12vh;
	}

	::v-deep .uni-noticebar {
		margin-left: 50%;
		transform: translateX(-50%);
		width: 95% !important;
		border-radius: 20px;
		font-size: 10px;
	}

	/* 语言选择器样式 */
	.language-selector {
		width: 100%;
		padding: 0 20px;
    box-sizing: border-box;
	}

	.language-label {
		font-size: 16px;
		color: #303133;
		font-weight: 600;
		margin-bottom: 15px;
	}

	.language-options {
		display: flex;
		flex-direction: row;
		gap: 20px;
	}

	.language-option {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 8px;
		padding: 12px 16px;
		min-height: 42px;
		background-color: #f5f7fa;
		border-radius: 10px;
		border: 2px solid transparent;
		transition: all 0.3s;
		cursor: pointer;
	}

	.language-option.active {
		background-color: #e3ecff;
		border-color: #4f84ff;
	}

	.option-radio {
		width: 18px;
		height: 18px;
		border: 2px solid #dcdfe6;
		border-radius: 50%;
		display: flex;
		justify-content: center;
		align-items: center;
		transition: all 0.3s;
	}

	.language-option.active .option-radio {
		border-color: #4f84ff;
	}

	.option-radio-inner {
		width: 10px;
		height: 10px;
		background-color: #4f84ff;
		border-radius: 50%;
	}

	.language-option text {
		font-size: 15px;
		color: #606266;
	}

	.language-option.active text {
		color: #4f84ff;
		font-weight: 500;
	}

	/* 上传按钮样式 */
	.upload-btn-container {
		width: 100%;
		padding: 0 20px;
    box-sizing: border-box;
	}

	.upload-btn {
		width: 100%;
		background-color: #4f84ff;
		color: #ffffff;
		border-radius: 12px;
		font-size: 15px;
		font-weight: 600;
		height: 44px;
		line-height: 44px;
		padding: 0;
		border: none;
	}


	.upload-btn:disabled {
		background-color: #c0c4cc;
		color: #ffffff;
	}

	.upload-btn::after {
		border: none;
	}

	.upload-limit-dialog {
		width: 290px;
		background-color: #ffffff;
		border-radius: 14px;
		padding: 18px 16px 14px 16px;
		box-sizing: border-box;
		position: relative;
	}

	.upload-limit-close {
		position: absolute;
		top: 10px;
		right: 10px;
		width: 28px;
		height: 28px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.upload-limit-title {
		font-size: 16px;
		font-weight: 700;
		color: #303133;
		text-align: center;
		margin-bottom: 10px;
	}

	.upload-limit-content {
		font-size: 13px;
		color: #606266;
		line-height: 1.5;
		text-align: left;
	}

	.upload-limit-actions {
		margin-top: 14px;
		display: flex;
		flex-direction: row;
		gap: 10px;
	}

	.upload-limit-btn {
		flex: 1;
		border-radius: 10px;
		font-size: 14px;
		height: 38px;
		line-height: 38px;
		padding: 0;
	}
  
	.upload-limit-btn.ghost {
		background-color: #f5f7fa;
		color: #303133;
	}

	.upload-limit-btn.primary {
		background-color: #4f84ff;
		color: #ffffff;
	}
</style>