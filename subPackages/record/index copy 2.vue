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
						<Player ref="player" :reclog="reclog" />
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
			<view v-show="recordStore.isRecording" style="margin-top: 20px;">
				<view style="height:15vh;width:100vw;display: flex;justify-content: center;align-items: center;">
					<view style="font-size: 50px;color: #313131;">{{recpowert}}</view>
				</view>
				<view class="recwave">
					<canvas v-show="!isShowingDialog" canvas-id="recwave" id="recwave" type="2d"
						class="recwave-WaveView" style="width: 100vw;height: 100px;"></canvas>
				</view>
				<view v-if="recordStore.isRecording" class="asr-box">
					<view class="asr-title">实时转写</view>
					<scroll-view class="asr-subtitle" scroll-y :scroll-into-view="asrScrollIntoView" :scroll-with-animation="true">
						<view v-for="seg in asrSegments" :key="seg.id" class="asr-seg" :id="'asr-seg-' + seg.id">
							<view class="asr-seg-time">{{ formatTime(seg.startMs, 0) }} - {{ formatTime(seg.endMs, 0) }}</view>
							<view class="asr-seg-text">{{ seg.text }}</view>
						</view>
						<view v-if="asrPartial" class="asr-seg asr-seg-partial" :id="'asr-seg-partial'">
							<view class="asr-seg-time">{{ formatTime(asrCurrentSegStartMs, 0) }} - {{ formatTime(recDurationMs, 0) }}</view>
							<view class="asr-seg-text">{{ asrPartial }}</view>
						</view>
					</scroll-view>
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
				<view class="upload-limit-title">上传次数已达上限</view>
				<view class="upload-limit-content">
					{{ uploadLimitDialogContent || '邀请新用户即可增加上传次数，或等到明天再试。' }}
				</view>
				<view class="upload-limit-actions">
					<button class="upload-limit-btn ghost" @click="closeUploadLimitDialog">我知道了</button>
					<button class="upload-limit-btn primary" open-type="share" @click="closeUploadLimitDialog">分享邀请链接</button>
				</view>
			</view>
		</uni-popup>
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
		checkDailyUploadLimit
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
	const asrScrollIntoView = ref('')
	const recDurationMs = ref(0)
	const asrCurrentSegStartMs = ref(0)
	let asrSegAutoId = 1
	let asrLastSegEndMs = 0
	let asrSentenceBuf = ''

	let volcAsrClient = null
	let asrBufferIdx = 0
	let asrSeq = 1
	let asrStarted = false
	let asrReady = false
	let asrPending = []
	const ASR_PENDING_MAX = 80
	let asrSentChunkCount = 0
	let asrLastSendLogAt = 0
	let asrLastFullText = ''
	let asrLastUtterKey = ''
	let asrLastUtterText = ''
	const asrFinalizedUtterKeys = new Set()

	const ASR_CHUNK_MS = 200
	const ASR_CHUNK_BYTES = 6400 // 200ms @ 16000Hz * 16bit * mono
	let asrPcmParts = []
	let asrPcmPartsLen = 0

	const extractFixedPcmChunks = (u8) => {
		try {
			const out = []
			if (!u8 || !u8.byteLength) return out
			asrPcmParts.push(u8)
			asrPcmPartsLen += u8.byteLength
			while (asrPcmPartsLen >= ASR_CHUNK_BYTES) {
				const chunk = new Uint8Array(ASR_CHUNK_BYTES)
				let filled = 0
				while (filled < ASR_CHUNK_BYTES && asrPcmParts.length) {
					const head = asrPcmParts[0]
					const need = ASR_CHUNK_BYTES - filled
					if (head.byteLength <= need) {
						chunk.set(head, filled)
						filled += head.byteLength
						asrPcmParts.shift()
					} else {
						chunk.set(head.subarray(0, need), filled)
						asrPcmParts[0] = head.subarray(need)
						filled += need
					}
				}
				asrPcmPartsLen -= ASR_CHUNK_BYTES
				out.push(chunk)
			}
			return out
		} catch (e) {
			return []
		}
	}

	const buildAsrWsUrl = () => {
		const raw = (env && env.URL != null) ? String(env.URL) : ''
		const host = raw.replace(/^https?:\/\//i, '').replace(/^wss?:\/\//i, '')
		const isMpWeixin = (typeof process !== 'undefined' && process.env && process.env.UNI_PLATFORM === 'mp-weixin')
		const proto = (process.env.NODE_ENV === 'production' || isMpWeixin) ? 'wss' : 'ws'
		const baseUrl = `${proto}://${host}/websocket/asr`
		const tokenRaw = (userStore && userStore.userInfo && userStore.userInfo.token) ? userStore.userInfo.token : ''
		const token = tokenRaw ? `Bearer ${tokenRaw}` : ''
		const clientId = env.VITE_APP_CLIENT_ID || ''
		return `${baseUrl}?Authorization=${encodeURIComponent(token)}&clientid=${encodeURIComponent(clientId)}`
	}

	const createWavChunk = (pcmBytes, sampleRate, channels, bitsPerSample) => {
		const sr = sampleRate || 16000
		const ch = channels || 1
		const bps = bitsPerSample || 16
		const dataBytes = pcmBytes && pcmBytes.byteLength ? pcmBytes.byteLength : 0

		const buffer = new ArrayBuffer(44 + dataBytes)
		const view = new DataView(buffer)
		let offset = 0
		const writeString = (str) => {
			for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
			offset += str.length
		}
		writeString('RIFF')
		view.setUint32(offset, 36 + dataBytes, true); offset += 4
		writeString('WAVE')
		writeString('fmt ')
		view.setUint32(offset, 16, true); offset += 4
		view.setUint16(offset, 1, true); offset += 2
		view.setUint16(offset, ch, true); offset += 2
		view.setUint32(offset, sr, true); offset += 4
		view.setUint32(offset, sr * ch * (bps / 8), true); offset += 4
		view.setUint16(offset, ch * (bps / 8), true); offset += 2
		view.setUint16(offset, bps, true); offset += 2
		writeString('data')
		view.setUint32(offset, dataBytes, true); offset += 4
		if (dataBytes) {
			new Uint8Array(buffer, 44).set(new Uint8Array(pcmBytes))
		}
		return buffer
	}

	const normalizeAsrStreamPayload = (message) => {
		try {
			if (!message || message.topic !== 'ASR_STREAM') return null
			const ok = (message.code === 200 && message.success)
			if (!ok) return null

			const toText = (val, depth = 0) => {
				try {
					if (val == null) return ''
					if (typeof val === 'string') return val
					if (typeof val === 'number' || typeof val === 'boolean') return String(val)
					if (depth > 3) return ''
					if (Array.isArray(val)) {
						const parts = []
						for (let i = 0; i < val.length; i++) {
							const t = toText(val[i], depth + 1)
							if (t) parts.push(t)
						}
						return parts.join('')
					}
					if (typeof val === 'object') {
						const v = val
						const nested = (
							v.text ||
							v.transcript ||
							v.result ||
							v.asrText ||
							v.fullText ||
							''
						)
						const t = toText(nested, depth + 1)
						if (t) return t
						try {
							return JSON.stringify(v)
						} catch (e) {
							return String(v)
						}
					}
					return String(val)
				} catch (e) {
					return ''
				}
			}

			const data = message.data
			// 兼容：data 直接是字符串
			if (typeof data === 'string') {
				return { fullText: data, deltaText: '', isFinal: false }
			}

			const obj = (data && typeof data === 'object') ? data : {}
			// 对齐后端结构：data.result.text + data.utterances[].text + utterance.definite
			const resultObj = (obj.result && typeof obj.result === 'object') ? obj.result : {}
			const utterances = Array.isArray(obj.utterances)
				? obj.utterances
				: (Array.isArray(resultObj.utterances) ? resultObj.utterances : [])
			const lastUtter = utterances.length ? utterances[utterances.length - 1] : null
			const utterText = toText(lastUtter && lastUtter.text)
			const utterStart = Number(lastUtter && (lastUtter.start_time ?? lastUtter.startTime))
			const utterEnd = Number(lastUtter && (lastUtter.end_time ?? lastUtter.endTime))
			const utterDefinite = lastUtter ? (lastUtter.definite === true) : false
			const fullText = toText(
				resultObj.text ||
				obj.text ||
				obj.transcript ||
				obj.asrText ||
				obj.fullText ||
				''
			)

			// 常见字段优先级：utterance 流 > delta/append/chunk > full text
			const deltaText = utterText || toText(
				obj.delta ||
				obj.append ||
				obj.chunk ||
				obj.diff ||
				obj.increment ||
				''
			)

			const status = (obj.status || obj.state || obj.type || '').toString().toLowerCase()
			const isFinal = (
				utterDefinite ||
				obj.isFinal === true ||
				obj.final === true ||
				obj.is_final === true ||
				status === 'final' ||
				status === 'end' ||
				status === 'done'
			)

			const utterKey = (Number.isFinite(utterStart) && Number.isFinite(utterEnd))
				? `${utterStart}-${utterEnd}`
				: ''

			return {
				fullText: typeof fullText === 'string' ? fullText : (fullText == null ? '' : String(fullText)),
				deltaText: typeof deltaText === 'string' ? deltaText : (deltaText == null ? '' : String(deltaText)),
				isFinal,
				utterKey,
				utterStartMs: Number.isFinite(utterStart) ? utterStart : null,
				utterEndMs: Number.isFinite(utterEnd) ? utterEnd : null,
				hasUtterance: !!utterText
			}
		} catch (e) {
			return null
		}
	}

	const applyAsrStreamText = (payload) => {
		try {
			if (!payload) return
			let delta = (payload.deltaText || '').toString()
			let full = (payload.fullText || '').toString()
			const isFinal = payload.isFinal === true
			const utterKey = (payload.utterKey || '').toString()

			const utterStartMs = payload.utterStartMs
			const utterEndMs = payload.utterEndMs
			const hasUtterance = payload.hasUtterance === true

			// 走后端 utterances 流：用 utterKey 去重 + 用 definite 控制 partial/final
			if (hasUtterance) {
				try {
					if (utterKey && utterKey !== asrLastUtterKey) {
						console.log('[ASR_STREAM] utterKey', utterKey, 'final', isFinal, 'deltaLen', delta.length, 'fullLen', full.length)
					}
				} catch (e) {}
				if (utterKey && utterKey !== asrLastUtterKey) {
					asrLastUtterKey = utterKey
					asrLastUtterText = ''
				}

				// 同一句在流式过程中会多次更新 text，这里始终展示最新 partial
				asrPartial.value = delta
				if (Number.isFinite(utterStartMs) && utterStartMs != null) {
					asrCurrentSegStartMs.value = utterStartMs
				}
				nextTick(() => {
					asrScrollIntoView.value = 'asr-seg-partial'
				})

				if (isFinal) {
					// definite=true：该句最终确定，落到 segments
					if (!utterKey || !asrFinalizedUtterKeys.has(utterKey)) {
						if (utterKey) asrFinalizedUtterKeys.add(utterKey)
						asrText.value += delta
						ingestAsrFinalText(delta, utterEndMs != null ? utterEndMs : recDurationMs.value, false, utterStartMs)
					}
					asrPartial.value = ''
					asrLastUtterText = delta
				}
				return
			}

			// 优先使用 delta；否则尝试用 full 计算增量，避免重复拼接
			if (!delta && full) {
				if (asrText.value && full.startsWith(asrText.value)) {
					delta = full.slice(asrText.value.length)
				} else if (asrLastFullText && full.startsWith(asrLastFullText)) {
					delta = full.slice(asrLastFullText.length)
				} else {
					// 无法对齐前缀时，不做累加，直接当作当前 partial 展示
					asrPartial.value = full
					asrLastFullText = full
					return
				}
			}

			asrLastFullText = full || (asrLastFullText + delta)
			if (!delta) return

			if (isFinal) {
				asrText.value += delta
				ingestAsrFinalText(delta, recDurationMs.value, false)
				asrPartial.value = ''
				return
			}

			// 非 final：只更新 partial，不追加到 asrText，避免重复
			asrPartial.value = delta
			nextTick(() => {
				asrScrollIntoView.value = 'asr-seg-partial'
			})
		} catch (e) {}
	}

	class BackendAsrWsClient {
		constructor(config = {}) {
			this.url = config.url
			this.onResult = config.onResult || (() => {})
			this.onError = config.onError || (() => {})
			this.socketOpen = false
			this.socketTask = null
			this.closed = false
		}

		connect() {
			return new Promise((resolve, reject) => {
				this.closed = false
				this.socketOpen = false
				this.socketTask = null
				let settled = false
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

				try {
					uni.offSocketOpen()
					uni.offSocketMessage()
					uni.offSocketError()
					uni.offSocketClose()
				} catch (e) {}

				uni.onSocketOpen(() => {
					this.socketOpen = true
					settleResolve()
				})
				uni.onSocketError((err) => {
					this.socketOpen = false
					if (!this.closed) settleReject(err)
					this.onError(err)
				})
				uni.onSocketClose(() => {
					this.socketOpen = false
				})
				uni.onSocketMessage((res) => {
					try {
						if (!res || res.data == null) return
						if (typeof res.data !== 'string') return
						const obj = JSON.parse(res.data)
						this.onResult(obj)
					} catch (e) {
						this.onError(e)
					}
				})

				let task = null
				try {
					task = uni.connectSocket({
						url: this.url,
						success: () => {},
						fail: (err) => settleReject(err)
					})
				} catch (e) {
					settleReject(e)
					return
				}
				this.socketTask = task || null
				if (this.socketTask && typeof this.socketTask.onOpen === 'function') {
					this.socketTask.onOpen(() => {
						this.socketOpen = true
						settleResolve()
					})
					this.socketTask.onError((err) => {
						this.socketOpen = false
						if (!this.closed) settleReject(err)
						this.onError(err)
					})
					this.socketTask.onClose(() => {
						this.socketOpen = false
					})
					this.socketTask.onMessage((res) => {
						try {
							if (!res || res.data == null) return
							if (typeof res.data !== 'string') return
							const obj = JSON.parse(res.data)
							this.onResult(obj)
						} catch (e) {
							this.onError(e)
						}
					})
				}

				setTimeout(() => {
					if (!this.socketOpen && !this.closed && !settled) {
						settleReject(new Error('ASR WebSocket connect timeout'))
					}
				}, 10000)
			})
		}

		sendBinary(arrayBuffer) {
			return new Promise((resolve, reject) => {
				if (!this.socketOpen) return reject(new Error('ASR socket not open'))
				const ab = arrayBuffer instanceof ArrayBuffer ? arrayBuffer : (arrayBuffer && arrayBuffer.buffer ? arrayBuffer.buffer : null)
				if (!ab) return reject(new Error('ASR invalid binary data'))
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

		close() {
			this.closed = true
			try {
				if (this.socketTask && typeof this.socketTask.close === 'function') {
					this.socketTask.close({})
				} else {
					uni.closeSocket()
				}
			} catch (e) {}
			this.socketOpen = false
			this.socketTask = null
		}
	}

	const startAsrSession = () => {
		try {
			asrReady = false
			asrPending = []
			asrSeq = 1
			asrStarted = true
			asrPartial.value = ''
			asrLastFullText = ''
			asrLastUtterKey = ''
			asrLastUtterText = ''
			asrFinalizedUtterKeys.clear()
			try {
				volcAsrClient && volcAsrClient.close()
			} catch (e) {}
			volcAsrClient = null
			console.log(buildAsrWsUrl())
			volcAsrClient = new BackendAsrWsClient({
				url: buildAsrWsUrl(),
				onResult: (message) => {
					try {
						const payload = normalizeAsrStreamPayload(message)
						if (!payload) return
						applyAsrStreamText(payload)
					} catch (e) {}
				},
				onError: (e) => {
					console.error('ASR error:', e)
				}
			})
			volcAsrClient.connect().then(() => {
				asrReady = true
				try {
					if (volcAsrClient && volcAsrClient.socketOpen && asrPending && asrPending.length) {
						const pending = asrPending
						asrPending = []
						for (let i = 0; i < pending.length; i++) {
							const wav = createWavChunk(pending[i].buffer.slice(pending[i].byteOffset, pending[i].byteOffset + pending[i].byteLength), 16000, 1, 16)
							volcAsrClient.sendBinary(wav).catch(() => {})
						}
					}
				} catch (e) {}
			}).catch((e) => {
				console.error('ASR connect failed:', e)
			})
		} catch (e) {
			console.error('ASR start failed:', e)
		}
	}

	const ingestAsrFinalText = (text, endMs, forceFlush, startMs) => {
		try {
			if (text == null) return
			if (typeof text !== 'string') {
				try {
					text = JSON.stringify(text)
				} catch (e) {
					text = String(text)
				}
			}
			if (!text) return
			let nowEndMs = typeof endMs === 'number' && endMs >= 0 ? endMs : 0
			const nowStartMs = (typeof startMs === 'number' && startMs >= 0) ? startMs : null

			// 若后端给出了该句的时间戳，优先按 utterance 的时间范围直接落段
			if (nowStartMs != null && nowEndMs > 0) {
				const segStart = Math.max(0, nowStartMs)
				const segEnd = Math.max(segStart, nowEndMs)
				const seg = {
					id: asrSegAutoId++,
					startMs: segStart,
					endMs: segEnd,
					text
				}
				asrSegments.value.push(seg)
				asrLastSegEndMs = Math.max(asrLastSegEndMs, segEnd)
				asrCurrentSegStartMs.value = asrLastSegEndMs
				nextTick(() => {
					asrScrollIntoView.value = 'asr-seg-' + seg.id
				})
				return
			}
			asrSentenceBuf += text

			const parts = asrSentenceBuf.split('。')
			const sentences = []
			for (let i = 0; i < parts.length; i++) {
				const isLast = i === parts.length - 1
				const raw = (parts[i] || '').trim()
				if (!raw) continue
				if (isLast && !forceFlush) continue
				sentences.push({
					text: isLast ? raw : (raw + '。'),
					len: raw.length
				})
			}

			if (!sentences.length) return
			const startBase = asrLastSegEndMs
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
			let remaining = delta
			for (let i = 0; i < sentences.length; i++) {
				const isLast = i === sentences.length - 1
				let segDelta = 0
				if (isLast) {
					segDelta = remaining
				} else {
					segDelta = Math.round(delta * ((sentences[i].len || 1) / totalLen))
					if (segDelta < minStep) segDelta = minStep
					if (segDelta > remaining - minStep) segDelta = Math.max(minStep, remaining - minStep)
				}
				const segEnd = curStart + segDelta
				const seg = {
					id: asrSegAutoId++,
					startMs: curStart,
					endMs: segEnd,
					text: sentences[i].text
				}
				asrSegments.value.push(seg)
				curStart = segEnd
				remaining = nowEndMs - curStart
			}

			asrLastSegEndMs = nowEndMs
			asrCurrentSegStartMs.value = asrLastSegEndMs
			asrSentenceBuf = parts[parts.length - 1] || ''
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

	const closeUploadLimitDialog = () => {
		uploadLimitDialog.value && uploadLimitDialog.value.close()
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

	onLoad((options) => {
		fromType.value = options.type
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
			asrScrollIntoView.value = ''
			asrSentenceBuf = ''
			asrLastSegEndMs = 0
			asrCurrentSegStartMs.value = 0
			asrBufferIdx = 0
			asrSeq = 1
			asrStarted = false
			asrReady = false
			asrPending = []
			asrPcmParts = []
			asrPcmPartsLen = 0
			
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
						const chunk = buffers[buffers.length - 1]
						const u8 = toU8Exact(chunk)
						if (u8 && u8.byteLength) {
							const fixedChunks = extractFixedPcmChunks(u8)
							for (let j = 0; j < fixedChunks.length; j++) {
								const c = fixedChunks[j]
								if (asrReady) {
									const wav = createWavChunk(c.buffer.slice(c.byteOffset, c.byteOffset + c.byteLength), 16000, 1, 16)
									volcAsrClient.sendBinary(wav).catch(() => {})
									asrSentChunkCount++
									const now = Date.now()
									if (asrSentChunkCount % 10 === 0 && now - asrLastSendLogAt > 800) {
										asrLastSendLogAt = now
										console.log('[ASR_SEND] chunks', asrSentChunkCount, 'wavBytes', wav.byteLength || (wav && wav.size) || '', 'pending', asrPending.length)
									}
								} else {
									asrPending.push(c)
									if (asrPending.length > ASR_PENDING_MAX) asrPending.shift()
								}
							}
						}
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
			uni.showToast({
				title: '启动录音失败，请重试',
				icon: 'none'
			})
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
				if (lowerFile.endsWith('.mp3') || 
					lowerFile.endsWith('.wav') || 
					lowerFile.endsWith('.pcm') ||
					file.startsWith('rec_') || 
					file.startsWith('recordapp-')) {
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
					uploadLimitDialogContent.value = data.message || `您今日已上传${data.todayCount}次，已达到每日上传次数上限（${data.dailyLimit}次）。您可以通过邀请新用户来增加上传次数，或等到明天再试。`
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
			return initData;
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
			await uploader.uploadFile(file);
			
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
		
		try {
			if (asrPartial.value) {
				asrText.value += asrPartial.value
				ingestAsrFinalText(asrPartial.value, recDurationMs.value, true)
				asrPartial.value = ''
			}
		} catch (e) {}
		
		try {
			volcAsrClient && volcAsrClient.close()
			volcAsrClient = null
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
				asrText.value += asrPartial.value
				ingestAsrFinalText(asrPartial.value, recDurationMs.value, true)
				asrPartial.value = ''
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
		alertDialog.value.open()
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
		background: rgba(0, 0, 0, 0.65);
		box-sizing: border-box;
		padding: 10px 12px;
	}

	.asr-title {
		font-size: 12px;
		color: rgba(255, 255, 255, 0.85);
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
		background-color: #fff;
		border-radius: 20px 20px 0 0;
		padding-bottom: env(safe-area-inset-bottom);
	}

	.page-content_bottom {
		position: absolute;
		bottom: 9vh;
		width: 100%;
		text-align: center;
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
		margin-top: 80px;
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