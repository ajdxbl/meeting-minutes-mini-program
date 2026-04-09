<template>
	<view>
		<view :style="{ height: navBarHeight + 'px' }" class="custom-nav-bar">

			<!-- 用户头像 -->
			<view class="user-avatar">
				<up-icon class="user-avatar_img" size="20" :bold="true" name="close" @click="goBack"></up-icon>
			</view>
		</view>
    <view class="up-detail-container" :style="{top:navBarHeight + 'px'}">
		<view class="nav-top">
			<view class="nav-title">{{taskName.slice(0, -4)}}</view>

			<view class="nav-actions">
				<button class="nav-action-btn" open-type="share">
					<up-icon name="share" size="22" color="#1f2329"></up-icon>
				</button>
				<view class="nav-action-btn nav-action-btn--ghost" @click="showMore = true">
					<uni-icons type="settings-filled" size="22" color="#1f2329"></uni-icons>
				</view>
			</view>
		</view>
      <view class="video-container" ref="videoContainer">
        <view class="player">
          <view class="audio-player">
            <view class="audio-player-main">
              <up-icon
                class="audio-player-play"
                :name="isAudioPlaying ? 'pause-circle-fill' : 'play-circle-fill'"
                color="#4f84ff"
                size="32"
                :bold="true"
                @click="toggleAudioPlay"
              ></up-icon>
              <text class="audio-time-text">{{ formatAudioTime(audioCurrentTime) }}</text>
              <slider
                class="audio-player-slider"
                :value="audioProgress"
                @change="onAudioSeek"
                :max="100"
                :min="0"
                step="1"
                block-size="14"
                activeColor="#4f84ff"
                backgroundColor="#e3edff"
                block-color="#4f84ff"
              ></slider>
              <text class="audio-time-text">{{ formatAudioTime(audioDuration) }}</text>
              <up-icon
                class="audio-player-setting"
                name="setting"
                color="#606266"
                size="20"
                @click="showAudioSettings = true"
              ></up-icon>
            </view>
          </view>
        </view>
      </view>
      <!-- 标签页，使用 fixed 定位固定在顶部，位于导航栏下方 -->
      <view class="tabs-container" ref="tabsContainer">

        <up-tabs class="up-tabs_detail" :current='currentIndex' :list="tabList" :activeStyle="{
                              color: '#303133',
                              fontWeight: 'bold',
                              transform: 'scale(1.05)'
                          }" :inactiveStyle="{
                              color: '#606266',
                              fontWeight: 'bold',
                              transform: 'scale(1)'
                          }" @click="click">
          <template #right>
            <view class="tabs-actions">
              <up-button v-if="isMyInfo && isEditContent" :disabled="taskStatus != '2'" @click="saveContent" type="primary" size="small" text="">保存</up-button>
              <up-button v-if="isMyInfo && contentTab !== 'raw' && contentTab !== 'roles'" :disabled="taskStatus != '2'" @click="showIsEdit" type="primary" size="small" text="">{{isEditContent?'返回' : '编辑'}}</up-button>
              <up-button v-if="!isEditContent" :disabled="taskStatus != '2'" @click="gotoMind" type="primary" size="small" text="思维导图">思维导图</up-button>
            </view>
          </template>
        </up-tabs>
      </view>
      <!-- 页面内容，设置了顶部内边距以避免被固定元素遮挡 -->
      <scroll-view class="page-content" scroll-y :scroll-into-view="scrollIntoViewId" :scroll-with-animation="true" :style="{ height: contentScrollHeight + 'px' }">
        <view v-if="!canShowContent" class="content_detail">
          <view class="ad-gate">
			<view style="margin-bottom: 40px;"><text class="ad-gate__title">请完成广告观看后显示内容</text></view>
            <up-button class="ad-gate__btn" type="primary" text="解锁内容" @click="retryWatchAd"></up-button>
          </view>
        </view>
        <view v-else class="content_detail">
          <view v-show="contentTab === 'opt'" class="detail_text" ref="detailTextRef">
            <view class="content-hint">
              <text>会议总结是对「会议本身的质量、效果、收获」的复盘评价；</text>
              <!-- <text>长按内容可复制</text> -->
            </view>
            <view v-show="taskStatus == '2'">
              <up-textarea v-if="isEditContent" class="textarea" v-model="resText" placeholder="展示结果" border="bottom" :height="safeTextHeight" :maxlength="-1"></up-textarea>
              <view v-else @longpress="handleLongPressSummary">
                <zero-markdown-view :markdown="newResText || ''"></zero-markdown-view>
              </view>
            </view>

            <view class="raw-segment-bubble raw-segment-bubble--skeleton" v-show="taskStatus != '2'">
                <view class="raw-segment-skeleton-line raw-segment-skeleton-line--short"></view>
                <view class="raw-segment-skeleton-line"></view>
                <view class="raw-segment-skeleton-line raw-segment-skeleton-line--long"></view>
            </view>
          </view>

          <view v-if="contentTab === 'raw' && createTime">
            <view class="content-hint">
              <text>长按单条内容可复制</text>
            </view>
            <view class="raw-segment-list">
              <view
                v-if="!isEditContent"
                v-for="item in meetingSegment"
                :key="item.segmentId"
                class="raw-segment-item"
                :class="{ 'raw-segment-item--active': item.segmentId === activeSegmentId }"
                :id="'seg-' + item.segmentId"
                @click="seekToSegment(item)"
              >
                  <view v-show="item.segmentStatus == 'COMPLETED'">
                    <view class="raw-segment-meta">
                      <text class="raw-segment-time">{{ formatSegmentDisplayTime(item.segmentStartTime) }} - {{ formatSegmentDisplayTime(item.segmentEndTime) }}</text>
                    </view>
                    <view class="raw-segment-bubble" @longpress.stop="handleLongPressSegment(item)">
                      <text class="raw-segment-text">{{ item.translatedText? item.translatedText : item.segmentText }}</text>
                    </view>
                  </view>	
                  <view class="raw-segment-bubble raw-segment-bubble--skeleton" v-show="item.segmentStatus != 'COMPLETED'">
                      <view class="raw-segment-skeleton-line raw-segment-skeleton-line--short"></view>
                      <view class="raw-segment-skeleton-line"></view>
                      <view class="raw-segment-skeleton-line raw-segment-skeleton-line--long"></view>
                  </view>
              </view>

              <view class="raw-segment-item" v-else v-for="item in meetingSegment">
                <view v-show="item.segmentStatus == 'COMPLETED'">
                  <view class="raw-segment-meta">
                    <text class="raw-segment-time">{{ formatSegmentDisplayTime(item.segmentStartTime) }} - {{ formatSegmentDisplayTime(item.segmentEndTime) }}</text>
                  </view>
                  <view>
                      <up-textarea
                        v-if="item.translatedText"
                        class="textarea segment-textarea"
                        v-model="item.translatedText"
                        placeholder="展示结果"
                        border="bottom"
                        :maxlength="-1"
                        :autoHeight="true"
                      ></up-textarea>
                      <up-textarea
                        v-else
                        class="textarea segment-textarea"
                        v-model="item.segmentText"
                        placeholder="展示结果"
                        border="bottom"
                        :maxlength="-1"
                        :autoHeight="true"
                      ></up-textarea>
                  </view>
                </view>	
              </view>
            </view>
          </view>

          <view v-if="contentTab === 'roles' && createTime">
            <view class="content-hint">
              <text>长按单条内容可复制</text>
            </view>
            <view class="raw-segment-list">
              <view
                v-if="!isEditContent"
                v-for="item in meetingSegment"
                :key="item.segmentId"
                class="raw-segment-item"
                :class="{ 'raw-segment-item--active': item.segmentId === activeSegmentId }"
                :id="'seg-' + item.segmentId"
                @click="seekToSegment(item)"
              >
                  <view v-show="item.segmentStatus == 'COMPLETED'">
                    <view class="raw-segment-meta">
                      <text class="raw-segment-time">{{ formatSegmentDisplayTime(item.segmentStartTime) }} - {{ formatSegmentDisplayTime(item.segmentEndTime) }}</text>
                    </view>
                    <view class="raw-segment-bubble" @longpress.stop="handleLongPressRoleSegment(item)">
                      <text class="raw-segment-text">{{ item.translatedRolesText ? item.translatedRolesText : (item.translatedText ? item.translatedText : item.segmentText) }}</text>
                    </view>
                  </view>	
                  <view class="raw-segment-bubble raw-segment-bubble--skeleton" v-show="item.segmentStatus != 'COMPLETED'">
                      <view class="raw-segment-skeleton-line raw-segment-skeleton-line--short"></view>
                      <view class="raw-segment-skeleton-line"></view>
                      <view class="raw-segment-skeleton-line raw-segment-skeleton-line--long"></view>
                  </view>
              </view>

              <view class="raw-segment-item" v-else v-for="item in meetingSegment">
                <view v-show="item.segmentStatus == 'COMPLETED'">
                  <view class="raw-segment-meta">
                    <text class="raw-segment-time">{{ formatSegmentDisplayTime(item.segmentStartTime) }} - {{ formatSegmentDisplayTime(item.segmentEndTime) }}</text>
                  </view>
                  <view>
                      <up-textarea
                        v-if="item.translatedRolesText"
                        class="textarea segment-textarea"
                        v-model="item.translatedRolesText"
                        placeholder="展示结果"
                        border="bottom"
                        :maxlength="-1"
                        :autoHeight="true"
                      ></up-textarea>
                      <up-textarea
                        v-else-if="item.translatedText"
                        class="textarea segment-textarea"
                        v-model="item.translatedText"
                        placeholder="展示结果"
                        border="bottom"
                        :maxlength="-1"
                        :autoHeight="true"
                      ></up-textarea>
                      <up-textarea
                        v-else
                        class="textarea segment-textarea"
                        v-model="item.segmentText"
                        placeholder="展示结果"
                        border="bottom"
                        :maxlength="-1"
                        :autoHeight="true"
                      ></up-textarea>
                  </view>
                </view>	
              </view>
            </view>
          </view>

          <view v-show="contentTab === 'nmt'" class="detail_text" ref="detailTextRef">
            <view class="content-hint">
              <text>会议纪要是对「会议议定的可执行事项」的客观纪实</text>
              <!-- <text>长按内容可复制</text> -->
            </view>
            <view v-show="taskStatus == '2'">
              <up-textarea v-if="isEditContent" class="textarea" v-model="minutesText" placeholder="展示结果" border="bottom" :height="safeTextHeight" :maxlength="-1"></up-textarea>
              <view v-else @longpress="handleLongPressMinutes">
                <zero-markdown-view :markdown="newMinutesText || ''"></zero-markdown-view>
              </view>
            </view>

            <view class="raw-segment-bubble raw-segment-bubble--skeleton" v-show="taskStatus != '2'">
                <view class="raw-segment-skeleton-line raw-segment-skeleton-line--short"></view>
                <view class="raw-segment-skeleton-line"></view>
                <view class="raw-segment-skeleton-line raw-segment-skeleton-line--long"></view>
            </view>
          </view>
        </view>
		<view style="height: 50px;"></view>
      </scroll-view>
      <ai-qa-btn :task-id="taskId" />
    </view>
	</view>
	

	<!-- 音频设置弹窗 -->
	<view v-if="showAudioSettings" class="audio-settings-mask" @click="showAudioSettings = false">
		<view class="audio-settings-panel" @click.stop>
			<view class="audio-settings-header">
				<text class="audio-settings-title">设置</text>
				<up-icon name="close" size="20" color="#303133" @click="showAudioSettings = false"></up-icon>
			</view>

			<view class="audio-settings-item">
				<view class="audio-settings-seek">
					<view class="audio-seek-btn" @click="seekBackward">
						<up-icon name="arrow-left" size="16" color="#4f84ff"></up-icon>
						<text class="audio-seek-text">快退10S</text>
					</view>
					<view class="audio-seek-btn" @click="seekForward">
						<text class="audio-seek-text">快进10S</text>
						<up-icon name="arrow-right" size="16" color="#4f84ff"></up-icon>
					</view>
				</view>
			</view>

			<view class="audio-settings-item">
				<text class="audio-settings-label">倍速调整</text>
			</view>

			<view class="audio-settings-speed">
				<view class="audio-speed-labels">
					<view 
						class="audio-speed-label" 
						:class="{ 'audio-speed-current': playbackRate === 0.8 }"
						@click="setPlaybackRate(0.8)"
					>
						<text>0.8X</text>
					</view>
					<view 
						class="audio-speed-label" 
						:class="{ 'audio-speed-current': playbackRate === 1.0 }"
						@click="setPlaybackRate(1.0)"
					>
						<text>1.0X</text>
					</view>
					<view 
						class="audio-speed-label" 
						:class="{ 'audio-speed-current': playbackRate === 1.25 }"
						@click="setPlaybackRate(1.25)"
					>
						<text>1.25X</text>
					</view>
					<view 
						class="audio-speed-label" 
						:class="{ 'audio-speed-current': playbackRate === 1.5 }"
						@click="setPlaybackRate(1.5)"
					>
						<text>1.5X</text>
					</view>
					<view 
						class="audio-speed-label" 
						:class="{ 'audio-speed-current': playbackRate === 2.0 }"
						@click="setPlaybackRate(2.0)"
					>
						<text>2.0X</text>
					</view>
				</view>
			</view>

			<view class="audio-settings-footer">
				<view class="audio-settings-cancel" @click="showAudioSettings = false">
					<text>取消</text>
				</view>
			</view>
		</view>
	</view>

  <!-- 更多设置弹窗 -->
	<view v-if="showMore" class="audio-settings-mask" @click="showMore = false">
		<view class="audio-settings-panel" @click.stop>
			<view class="audio-settings-header">
				<text class="audio-settings-title">更多设置</text>
				<up-icon name="close" size="20" color="#303133" @click="showMore = false"></up-icon>
			</view>
			<view class="more-settings-section">
				<view class="more-settings-section__header">
					<up-button class="more-settings-section__btn" :disabled="!taskId" size="small" type="primary" text="导出DOC" @click="handleExportDoc"></up-button>
					<up-button class="more-settings-section__btn" :disabled="!taskId" size="small" type="primary" text="附件" @click="goToAttachments"></up-button>
					<up-button class="more-settings-section__btn" :disabled="!taskId || !audioUrl" size="small" type="error" text="删除录音" @click="handleDeleteAudio"></up-button>
				</view>
			</view>

			<view class="audio-settings-footer">
				<view class="audio-settings-cancel" @click="showMore = false">
					<text>取消</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		getCurrentInstance,
		onMounted,
		onUnmounted,
		reactive,
		nextTick,
		watch
	} from 'vue';
	import {
		useAuthStore
	} from '@/store/index.js';
	import {
		getToken
	} from '@/utils/auth';
	import {
		getAiTask,
		updateAiTask,
		delAiTaskAudio,
    getmeetingSegment,
    getmeetingSegmentDetail,
    putmeetingSegment
	} from '../../api/index.js';
	import {
		onReady,
		onLoad,
		onHide,
		onUnload,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app' // 新增引入
	import mindMap from '@/components/mind-map/mind-map.vue'
	import AiQaBtn from '@/components/ai-qa-btn/ai-qa-btn.vue'
	import { getMembershipStatus } from '@/api/my.js'

	const navBarHeight = ref(0);
	const userStore = useAuthStore();
	const taskId = ref('') // 创建响应式变量
	const taskName = ref('')
	const taskStatus = ref('')
	let videoAd = null
	let isPageAlive = true
	let windowResizeHandler = null
	let playbackRateTimeoutId = null
	let playbackRateReadyTimeoutId = null

	const resText = ref(
		'仅嗯嗯两个简单表述，信息过少，没有具体会议相关内容。请你提供实际的会议录音转文字内容、会议主题等相关信息，以便我提炼关键信息、形成会议纪要。'
	)
	const newResText = ref('')
	const rawText = ref('')
	const isEditContent = ref(false)

  const minutesText = ref('')
  const newMinutesText = ref('')
	// 创建响应式数据 
	const list1 = reactive([
		{
			name: '字幕'
		},
		{
			name: '分角'
		},
		{
			name: '总结'
		},
		{ name: '纪要' },
	]);
	const currentIndex = ref(0)
	// const showResult = ref(0)
	const detailTextRef = ref(null)
	const textareaHeight = ref(0)
	const textHeight = ref(0)
	const safeTextHeight = computed(() => {
		const h = Number(textHeight.value) || 0
		return h > 360 ? h : 360
	})
	const tabsHeight = ref(0)
	const videoHeight = ref(0)
	const systemHeight = ref(0)
	const audioUrl = ref('')
	let innerAudioContext = null
	const isAudioPlaying = ref(false)
	const audioDuration = ref(0)
	const audioCurrentTime = ref(0)
	const audioProgress = ref(0)
	const pendingSeekTime = ref(null)
	const contentTab = ref('raw')
	const activeSegmentId = ref(null)
	const activeSegmentAnchor = computed(() =>
		activeSegmentId.value ? 'seg-' + activeSegmentId.value : ''
	)
	const scrollIntoViewId = ref('')
	let autoScrollTimer = null
	let lastAutoScrollTs = 0

	const requestScrollToActiveSegment = () => {
		if (autoScrollTimer) {
			clearTimeout(autoScrollTimer)
			autoScrollTimer = null
		}
		const now = Date.now()
		const wait = Math.max(0, 250 - (now - lastAutoScrollTs))
		autoScrollTimer = setTimeout(async () => {
			autoScrollTimer = null
			lastAutoScrollTs = Date.now()
			if (!activeSegmentAnchor.value) return
			scrollIntoViewId.value = ''
			await nextTick()
			scrollIntoViewId.value = activeSegmentAnchor.value
		}, wait)
	}

	const mindDataObj = ref()
	const mindData = ref()

	const showMindMap = ref(true);
	const meetingSegment = ref([])
	const showAudioSettings = ref(false)
  	const showMore = ref(false)
	const skipSilence = ref(false)
	const playbackRate = ref(1.0)
	const detailIntervalId = ref(null)
	const detailstartgetDetail = ref(null)
	const createTime = ref()
  	const isMyInfo = ref(true)
	const adRequired = ref(false)
	const adCompleted = ref(false)
	const canShowContent = computed(() => !adRequired.value || adCompleted.value)
	const isDevBuild = async () => {
		// const cached = uni.getStorageSync('isVip')
		// if (cached === true || cached === false) {
		// 	return cached
		// }
		// if (cached === 'true') return true
		// if (cached === 'false') return false

		const res = await getMembershipStatus()
		const data = res && res.data ? res.data : null
		if (data && data.code === 200) {
			if(data.data.isMember == 1) {
				uni.setStorageSync('isVip', true)
				return true
			}else {
				uni.setStorageSync('isVip', false)
				return false
			}
		} else if (data && data.code === 201) {
			uni.setStorageSync('isVip', false)
			return false
		}
		return false
	}

	const tabList = computed(() => {
		if (createTime.value === false) {
			return [
				{
					name: '总结'
				}
			]
		}
		return list1
	})

	const contentScrollHeight = computed(() => {
		const h = systemHeight.value - textareaHeight.value
    return h > 0 ? h : 0
  })

	watch([activeSegmentId, contentTab, isEditContent], () => {
		if (contentTab.value !== 'raw' && contentTab.value !== 'roles') return
		if (isEditContent.value) return
		if (!activeSegmentId.value) return
		requestScrollToActiveSegment()
	})

	onLoad(async (options) => {
		const safeJsonParse = (val) => {
			if (val == null) return null
			if (typeof val !== 'string') return val
			const trimmed = val.trim()

			if (!trimmed) return null

			let text = trimmed
			try {
				text = decodeURIComponent(text)
			} catch (e) {
				// ignore decode errors
			}
			try {
				return JSON.parse(text)
			} catch (e) {
				console.warn('[detail] route json parse failed', {
					message: e?.message,
					input: text.length > 200 ? text.slice(0, 200) + '...' : text
				})
				return null
			}
		}

		if (!getToken()) {
			uni.navigateTo({
				url: '/pages/login'
			})
			return
		}

		let didProceedInit = false
		const proceedInit = async () => {
			if (didProceedInit) return
			if (!isPageAlive) return
			didProceedInit = true
			currentIndex.value = 0
			contentTab.value = 'raw'

			if (options?.taskId) {
				taskId.value = options.taskId
				taskName.value = options.taskName || ''
				mindData.value = safeJsonParse(options.taskMindMap)
				mindDataObj.value = safeJsonParse(options.taskMindXxcMap)
				await loadTaskDetail(taskId.value)
				if (!isPageAlive) return
				await getMeetingSegment(taskId.value)
			}
			if (options?.audioUrl) {
				audioUrl.value = decodeURIComponent(options.audioUrl)
				initAudio()
			}
		}

		const ensureProceedInit = () => {
			proceedInit().catch(() => {})
		}

		if (await isDevBuild()) {
			adRequired.value = false
			adCompleted.value = true
			ensureProceedInit()
			return
		}

		const isFromShare = options?.fromShare === '1' || options?.fromShare === 1
		if (isFromShare) {
			adRequired.value = false
			ensureProceedInit()
			return
		}

		if (typeof wx !== 'undefined' && wx.createRewardedVideoAd) {
			try {
				videoAd = wx.createRewardedVideoAd({ adUnitId: 'adunit-60218cff9cabc5a3' })
				adRequired.value = true
				adCompleted.value = false
				videoAd.onLoad(() => {})
				videoAd.onError((err) => {
					console.error('激励视频广告加载失败', err)
					adRequired.value = false
					ensureProceedInit()
				})
				videoAd.onClose((res) => {
					if (!isPageAlive) return
					if (res && res.isEnded) {
						adCompleted.value = true
						ensureProceedInit()
						return
					}
					// 未看完：停留在提示态
					adCompleted.value = false
				})
			} catch (e) {
				videoAd = null
			}
		}

		if (videoAd) {
			videoAd
				.show()
				.catch(() => {
					videoAd
						.load()
						.then(() => videoAd.show())
						.catch((err) => {
							console.error('激励视频 广告显示失败', err)
							adRequired.value = false
							ensureProceedInit()
							return
						})
				})
		} else {
			adRequired.value = false
			ensureProceedInit()
		}
	})

	const retryWatchAd = async () => {
		if (!isPageAlive) return
		if (await isDevBuild()) {
			adRequired.value = false
			adCompleted.value = true
			return
		}

		if (!videoAd) {
			uni.showToast({ title: '当前环境不支持广告', icon: 'none' })
			adRequired.value = false
			return
		}

		try {
			await videoAd.show()
		} catch (e) {
			try {
				await videoAd.load()
				await videoAd.show()
			} catch (err) {
				console.error('激励视频 广告显示失败', err)
				adRequired.value = false
				// 兜底：允许展示内容
				adCompleted.value = true
			}
		}
	}

	const deletingAudio = ref(false)

	const handleExportDoc = () => {
		if (!taskId.value) {
			uni.showToast({ title: 'taskId 缺失', icon: 'none' })
			return
		}
		showMore.value = false
		uni.showActionSheet({
			itemList: ['保存到本地', '分享到微信'],
			success: (res) => {
				if (res.tapIndex === 0) {
					saveDocToLocal()
					return
				}
				if (res.tapIndex === 1) {
					shareDocToWeChat()
				}
			}
		})
	}

	const getExportDocTitle = () => {
		const base = taskName.value ? taskName.value.slice(0, -4) : '会议纪要'
		return String(base || '会议纪要')
			.replace(/[\\/:*?"<>|]/g, '_')
			.trim() || '会议纪要'
	}

	const escapeHtml = (val) => {
		return String(val || '')
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
	}

	const escapeXml = (val) => {
		return String(val || '')
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&apos;')
	}

	const splitToLines = (text) => {
		return String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
	}

	const buildWordParagraphXml = (text, opts = {}) => {
		const isBold = !!opts.bold
		const lines = splitToLines(text)
		if (!lines.length) {
			return '<w:p/>'
		}
		return lines
			.map((line) => {
				const t = escapeXml(line)
				const rPr = isBold ? '<w:rPr><w:b/></w:rPr>' : ''
				return `<w:p><w:r>${rPr}<w:t xml:space="preserve">${t}</w:t></w:r></w:p>`
			})
			.join('')
	}

	const buildDocxXmlParts = () => {
		const title = getExportDocTitle()
		const summary = newResText.value || resText.value
		const minutes = newMinutesText.value || minutesText.value

		const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
	<w:body>
		${buildWordParagraphXml(title, { bold: true })}
		${buildWordParagraphXml('')}
		${buildWordParagraphXml('总结', { bold: true })}
		${buildWordParagraphXml(summary)}
		${buildWordParagraphXml('')}
		${buildWordParagraphXml('纪要', { bold: true })}
		${buildWordParagraphXml(minutes)}
		<w:sectPr/>
	</w:body>
</w:document>`

		const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
	<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
	<Default Extension="xml" ContentType="application/xml"/>
	<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`

		const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
	<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

		return {
			'[Content_Types].xml': contentTypesXml,
			'_rels/.rels': relsXml,
			'word/document.xml': documentXml
		}
	}

	const crc32Table = (() => {
		const table = new Uint32Array(256)
		for (let i = 0; i < 256; i++) {
			let c = i
			for (let k = 0; k < 8; k++) {
				c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
			}
			table[i] = c >>> 0
		}
		return table
	})()

	const crc32 = (bytes) => {
		let c = 0xFFFFFFFF
		for (let i = 0; i < bytes.length; i++) {
			c = crc32Table[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8)
		}
		return (c ^ 0xFFFFFFFF) >>> 0
	}

	const concatU8 = (chunks) => {
		let total = 0
		for (const c of chunks) total += c.length
		const out = new Uint8Array(total)
		let offset = 0
		for (const c of chunks) {
			out.set(c, offset)
			offset += c.length
		}
		return out
	}

	const u16 = (n) => {
		const b = new Uint8Array(2)
		b[0] = n & 0xFF
		b[1] = (n >>> 8) & 0xFF
		return b
	}

	const u32 = (n) => {
		const b = new Uint8Array(4)
		b[0] = n & 0xFF
		b[1] = (n >>> 8) & 0xFF
		b[2] = (n >>> 16) & 0xFF
		b[3] = (n >>> 24) & 0xFF
		return b
	}

	const strToU8 = (s) => {
		const str = String(s)
		if (typeof TextEncoder !== 'undefined') {
			return new TextEncoder().encode(str)
		}
		const encoded = unescape(encodeURIComponent(str))
		const out = new Uint8Array(encoded.length)
		for (let i = 0; i < encoded.length; i++) out[i] = encoded.charCodeAt(i)
		return out
	}

	const createZipStore = (files) => {
		const localChunks = []
		const centralChunks = []
		let offset = 0
		let fileCount = 0

		for (const name of Object.keys(files)) {
			const dataU8 = strToU8(files[name])
			const nameU8 = strToU8(name)
			const crc = crc32(dataU8)
			const size = dataU8.length
			const localHeader = concatU8([
				u32(0x04034b50),
				u16(20),
				u16(0),
				u16(0),
				u16(0),
				u16(0),
				u32(crc),
				u32(size),
				u32(size),
				u16(nameU8.length),
				u16(0),
				nameU8
			])
			localChunks.push(localHeader, dataU8)

			const centralHeader = concatU8([
				u32(0x02014b50),
				u16(20),
				u16(20),
				u16(0),
				u16(0),
				u16(0),
				u16(0),
				u32(crc),
				u32(size),
				u32(size),
				u16(nameU8.length),
				u16(0),
				u16(0),
				u16(0),
				u16(0),
				u32(0),
				u32(offset),
				nameU8
			])
			centralChunks.push(centralHeader)

			offset += localHeader.length + dataU8.length
			fileCount++
		}

		const centralDir = concatU8(centralChunks)
		const centralOffset = offset
		const centralSize = centralDir.length

		const endRecord = concatU8([
			u32(0x06054b50),
			u16(0),
			u16(0),
			u16(fileCount),
			u16(fileCount),
			u32(centralSize),
			u32(centralOffset),
			u16(0)
		])

		const zipU8 = concatU8([...localChunks, centralDir, endRecord])
		return zipU8.buffer
	}

	const buildExportDocxBuffer = () => {
		const parts = buildDocxXmlParts()
		return createZipStore(parts)
	}

	const generateDocTempFile = async () => {
		if (typeof wx === 'undefined' || !wx.getFileSystemManager) {
			uni.showToast({ title: '当前环境不支持导出', icon: 'none' })
			return ''
		}
		const docxBuffer = buildExportDocxBuffer()
		const fileName = `${getExportDocTitle()}_${Date.now()}.docx`
		const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
		try {
			const fs = wx.getFileSystemManager()
			await new Promise((resolve, reject) => {
				fs.writeFile({
					filePath,
					data: docxBuffer,
					success: resolve,
					fail: reject
				})
			})
			return filePath
		} catch (e) {
			uni.showToast({ title: '导出失败', icon: 'none' })
			return ''
		}
	}

	const generateDocTempFileSync = () => {
		if (typeof wx === 'undefined' || !wx.getFileSystemManager) {
			uni.showToast({ title: '当前环境不支持导出', icon: 'none' })
			return ''
		}
		const docxBuffer = buildExportDocxBuffer()
		const fileName = `${getExportDocTitle()}_${Date.now()}.docx`
		const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
		try {
			const fs = wx.getFileSystemManager()
			if (typeof fs.writeFileSync === 'function') {
				fs.writeFileSync(filePath, docxBuffer)
				return filePath
			}
			uni.showToast({ title: '导出失败', icon: 'none' })
			return ''
		} catch (e) {
			uni.showToast({ title: '导出失败', icon: 'none' })
			return ''
		}
	}

	const saveDocToLocal = async () => {
		try {
			uni.showLoading({ title: '导出中', mask: true })
			const tempDocPath = await generateDocTempFile()
			if (!tempDocPath) return
			try {
				await uni.openDocument({ filePath: tempDocPath, fileType: 'docx', showMenu: true })
			} catch (e) {
				uni.showToast({ title: '打开失败', icon: 'none' })
				return
			}
			uni.showToast({ title: '已生成', icon: 'none' })
		} catch (e) {
			console.log(e)
			uni.showToast({ title: '保存失败', icon: 'none' })
		} finally {
			uni.hideLoading()
		}
	}

	const shareDocToWeChat = () => {
		try {
			if (typeof wx === 'undefined' || typeof wx.shareFileMessage !== 'function') {
				uni.showToast({ title: '当前微信版本不支持文件分享', icon: 'none' })
				return
			}
			const tempDocPath = generateDocTempFileSync()
			if (!tempDocPath) return
			wx.shareFileMessage({
				filePath: tempDocPath,
				fileName: `${getExportDocTitle()}.docx`,
				success: () => {},
				fail: () => {
					uni.showToast({ title: '分享失败', icon: 'none' })
				}
			})
		} catch (e) {
			console.log(e)
			uni.showToast({ title: '分享失败', icon: 'none' })
		}
	}

	const goBack = () => {
		const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
		if (pages && pages.length > 1) {
			uni.navigateBack()
		} else {
			uni.switchTab({
				url: '/pages/list/index'
			})
		}
		closeMindBox()
	}

	const goToAttachments = () => {
		if (!taskId.value) {
			uni.showToast({ title: 'taskId 缺失', icon: 'none' })
			return
		}
		showMore.value = false
		uni.navigateTo({
			url: '/pages/list/attachments?taskId=' + encodeURIComponent(taskId.value)
		})
	}

	const handleDeleteAudio = async () => {
		if (!taskId.value) {
			uni.showToast({ title: 'taskId 缺失', icon: 'none' })
			return
		}
		if (!audioUrl.value) {
			uni.showToast({ title: '暂无音频', icon: 'none' })
			return
		}
		if (deletingAudio.value) return

		uni.showModal({
			title: '删除录音',
			content: '删除后不可恢复，确定删除当前录音吗？',
			confirmText: '删除',
			confirmColor: '#f56c6c',
			success: async (res) => {
				if (!res.confirm) return
				deletingAudio.value = true
				try {
					const apiRes = await delAiTaskAudio(taskId.value)
					const data = apiRes?.data
					if (data?.code == 200) {
						showMore.value = false
						destroyAudio()
						audioUrl.value = ''
						isAudioPlaying.value = false
						audioDuration.value = 0
						audioCurrentTime.value = 0
						audioProgress.value = 0
						pendingSeekTime.value = null
						activeSegmentId.value = null
						meetingSegment.value = []

						uni.showToast({ title: '删除成功', icon: 'none' })
						await getDetail(taskId.value)
						await getMeetingSegment()
						return
					}
					uni.showToast({ title: data?.msg || '删除失败', icon: 'none' })
				} catch (e) {
					console.error('删除录音失败', e)
					uni.showToast({ title: '删除失败', icon: 'none' })
				} finally {
					deletingAudio.value = false
				}
			}
		})
	}

	// 获取详情方法示例
	const loadTaskDetail = async (id) => {
		await getDetail(id)
	}

	// 定义方法  
	const click = (item) => {
		currentIndex.value = item.index;
		if (createTime.value === false) {
			contentTab.value = 'opt'
			return
		}
		if (item.index === 0) {
			contentTab.value = 'raw'
		} else if (item.index === 1) {
			contentTab.value = 'roles'
		} else if (item.index === 2) {
			contentTab.value = 'opt'
		} else if (item.index === 3) {
			contentTab.value = 'nmt'
		}
	}
	
	const showIsEdit = () => {
		isEditContent.value = !isEditContent.value
		resText.value = newResText.value
	}
	
	const saveContent = async () => {
    if(contentTab.value === 'opt' || contentTab.value === 'nmt') {
      const { data } = await updateAiTask({
        userId: userStore.userId,
        taskId: taskId.value,
        taskSummary: resText.value,
        taskMinutes: minutesText.value
      })
      if (data.code == 200) {
        uni.showToast({
          title: '修改成功',
          icon: 'none'
        });
        await getDetail(taskId.value)
        isEditContent.value = false
        
      } else {
        uni.showToast({
          title: data.msg,
          icon: 'fail',
          icon: 'none'
        })
      }
    }else {
      const { data } = await putmeetingSegment({
        userId: userStore.userId,
        taskId: taskId.value,
        taskSummary: resText.value
      })
    }
	}

	const gotoMind = () => {
		uni.navigateTo({
			url: '/pages/list/MindMap?mindData=' + taskId.value + '&userId=' + userStore.userId
		});
	}

	/** 获取详情信息 */
	const getDetail = async (id) => {
		const res = await getAiTask(id)
		if (res.data.code == 200) {
			const detail = res.data.data || {};
			rawText.value = detail.taskRawContent || detail.taskContent;
	    taskStatus.value = detail.taskStatus
			resText.value = detail.taskSummary;
			newResText.value = resText.value

      minutesText.value = detail.taskMinutes;
			newMinutesText.value = minutesText.value
	    const createTimeStr = detail.createTime
	    isMyInfo.value = detail.userId == userStore.userId
	    	  if (createTimeStr) {
	      	const recordDate = new Date(createTimeStr.replace(/-/g, '/'))
	      	const cutoffDate = new Date('2025/12/04 11:00:00')
	      	if(recordDate < cutoffDate){
	        	createTime.value = false
	        	currentIndex.value = 0
	        	contentTab.value = 'opt'
	      	}else {
	        	createTime.value = true
	      	}
	    	} else {
	      	createTime.value = false
	      	currentIndex.value = 0
	      	contentTab.value = 'opt'
	    	}
	    	// 根据是否已有总结内容，控制 getDetail 轮询
	    	if (newResText.value) {
	      	stopgetDetail()
	    	} else {
	      	startgetDetail()
	    	}
			audioUrl.value = detail.ossUrl || audioUrl.value
			if (audioUrl.value) {
				if (innerAudioContext) {
					innerAudioContext.src = audioUrl.value
				} else {
					initAudio()
				}
			}
		} else {
			uToastRef.value.show({
				type: 'error',
				icon: false,
				message: res.data.msg,
				title: res.data.msg
			});
		}
	};

	const closeMindBox = () => {
		showMindMap.value = false;
		mindData.value = null;
	};

	const switchContentTab = (type) => {
		if (type === contentTab.value) return
		contentTab.value = type
	}

	const copyCurrentContent = () => {
		const text = contentTab.value === 'raw' ? rawText.value : newResText.value
		if (!text) {
			uni.showToast({
				title: '暂无内容',
				icon: 'none'
			})
			return
		}
		uni.setClipboardData({
			data: text,
			success() {
				uni.showToast({
					title: '已复制',
					icon: 'none'
				})
			}
		})
	}

	const initAudio = () => {
		if (!audioUrl.value || innerAudioContext) return
		innerAudioContext = uni.createInnerAudioContext()
		innerAudioContext.src = audioUrl.value
		innerAudioContext.obeyMuteSwitch = false
		// 设置初始倍速
		if (playbackRate.value !== 1.0) {
			try {
				innerAudioContext.playbackRate = playbackRate.value
			} catch (e) {
				console.log('设置初始倍速失败', e)
			}
		}
		// 监听音频元数据加载完成，尽早获取时长
		if (innerAudioContext.onLoadedMetadata) {
			innerAudioContext.onLoadedMetadata(() => {
				if (innerAudioContext.duration && !Number.isNaN(innerAudioContext.duration)) {
					audioDuration.value = innerAudioContext.duration
				}
			})
		}
		innerAudioContext.onCanplay(() => {
			// 更新音频总时长
			if (innerAudioContext.duration && !Number.isNaN(innerAudioContext.duration)) {
				audioDuration.value = innerAudioContext.duration
			}
			if (pendingSeekTime.value != null) {
				innerAudioContext.seek(pendingSeekTime.value)
				pendingSeekTime.value = null
			}
			// 确保倍速设置生效
			if (playbackRate.value !== 1.0) {
				try {
					innerAudioContext.playbackRate = playbackRate.value
				} catch (e) {
					console.log('onCanplay 设置倍速失败', e)
				}
			}
		})
		innerAudioContext.onPlay(() => {
			isAudioPlaying.value = true
		})
		innerAudioContext.onPause(() => {
			isAudioPlaying.value = false
		})
		innerAudioContext.onStop(() => {
			isAudioPlaying.value = false
			audioCurrentTime.value = 0
			audioProgress.value = 0
		})
		innerAudioContext.onEnded(() => {
			isAudioPlaying.value = false
			audioCurrentTime.value = 0
			audioProgress.value = 0
			activeSegmentId.value = null
		})
		innerAudioContext.onTimeUpdate(() => {
			audioDuration.value = innerAudioContext.duration || 0
			audioCurrentTime.value = innerAudioContext.currentTime || 0
			if (audioDuration.value) {
				audioProgress.value = Math.round(audioCurrentTime.value / audioDuration.value * 100)
			}
			// 根据当前播放时间高亮原文分段
			const current = audioCurrentTime.value || 0
			let foundId = null
			if (Array.isArray(meetingSegment.value) && meetingSegment.value.length) {
				for (const seg of meetingSegment.value) {
					const start = parseSegmentTime(seg.segmentStartTime)
					const end = parseSegmentTime(seg.segmentEndTime)
					if (current >= start && current < end) {
						foundId = seg.segmentId
						break
					}
				}
			}
			activeSegmentId.value = foundId
		})
	}

	const destroyAudio = () => {
		if (innerAudioContext) {
			innerAudioContext.stop()
			innerAudioContext.destroy()
			innerAudioContext = null
		}
	}

	const toggleAudioPlay = () => {
		if (!audioUrl.value) {
			uni.showToast({
				title: '暂无音频',
				icon: 'none'
			})
			return
		}
		if (!innerAudioContext) {
			initAudio()
		}
		if (!innerAudioContext) return
		if (isAudioPlaying.value) {
			innerAudioContext.pause()
		} else {
			innerAudioContext.play()
		}
	}

	const onAudioSeek = (e) => {
		if (!innerAudioContext || !audioDuration.value) return
		const val = e.detail.value || 0
		const time = audioDuration.value * val / 100
		innerAudioContext.seek(time)
	}

	const formatAudioTime = (val) => {
		const seconds = Math.floor(val || 0)
		const m = Math.floor(seconds / 60)
		const s = seconds % 60
		const mm = m < 10 ? '0' + m : '' + m
		const ss = s < 10 ? '0' + s : '' + s
		return mm + ':' + ss
	}

	const formatSegmentDisplayTime = (val) => {
		const seconds = Math.floor(parseSegmentTime(val) || 0)
		const h = Math.floor(seconds / 3600)
		const m = Math.floor((seconds % 3600) / 60)
		const s = seconds % 60
		const mm = m < 10 ? '0' + m : '' + m
		const ss = s < 10 ? '0' + s : '' + s
		if (h <= 0) {
			// 不足一小时：只显示 分:秒
			return mm + ':' + ss
		}
		const hh = h < 10 ? '0' + h : '' + h
		return hh + ':' + mm + ':' + ss
	}

	const parseSegmentTime = (val) => {
		if (val === null || val === undefined || val === '') return 0
		if (typeof val === 'number') return val

		if (typeof val === 'string') {
			const trimmed = val.trim()
			if (!trimmed) return 0
			const num = Number(trimmed)
			if (!Number.isNaN(num)) return num
			const parts = trimmed.split(':').map(p => Number(p))
			if (parts.some(n => Number.isNaN(n))) return 0
			if (parts.length === 3) {
				return parts[0] * 3600 + parts[1] * 60 + parts[2]
			}
			if (parts.length === 2) {
				return parts[0] * 60 + parts[1]
			}
		}
		return 0
	}

	const seekToSegment = (item) => {
		try {
			if (!item) return
			activeSegmentId.value = item.segmentId || null
			const start = parseSegmentTime(item.segmentStartTime)
			const startTime = Math.max(0, Number(start) || 0)
			if (!audioUrl.value) {
				uni.showToast({ title: '暂无音频', icon: 'none' })
				return
			}
			if (!innerAudioContext) {
				pendingSeekTime.value = startTime
				initAudio()
				return
			}
			const wasPlaying = isAudioPlaying.value
			innerAudioContext.pause()
			innerAudioContext.seek(startTime)
			if (wasPlaying) {
				innerAudioContext.play()
			}
		} catch (e) {
			console.error('seekToSegment failed', e)
		}
	}

  const getMeetingSegment = async () => {
    if (!isPageAlive) return
    const res = await getmeetingSegment({taskId:taskId.value})
    if (res.data.code == 200) {
      meetingSegment.value = res.data.rows
    } else {
      uToastRef.value.show({
        type: 'error',
        icon: false,
        message: res.data.msg,
        title: res.data.msg
      });
    }
  }

  const getMeetingSegmentDetail = async () => {
    const res = await getmeetingSegmentDetail()
    if (res.data.code == 200) {

    } else {
      uToastRef.value.show({
        type: 'error',
        icon: false,
        message: res.data.msg,
        title: res.data.msg
      });
    }
  }

	 const startDetailPolling = () => {
	   if (detailIntervalId.value) return
	   detailIntervalId.value = setInterval(async () => {
	     if (!isPageAlive) return
	     try {
	       await getMeetingSegment()
	     } catch (e) {
	       console.error('轮询任务详情失败', e)
	     }
	   }, 3000)
	 }

	 const stopDetailPolling = () => {
	   if (detailIntervalId.value) {
	     clearInterval(detailIntervalId.value)
	     detailIntervalId.value = null
	   }
	 }

   	const startgetDetail = () => {
	   if (detailstartgetDetail.value || !taskId.value) return
	   detailstartgetDetail.value = setInterval(async () => {
	     if (!isPageAlive) return
	     try {
	       await getDetail(taskId.value)
	     } catch (e) {
	       console.error('轮询任务详情失败', e)
	     }
	   }, 3000)
	 }

	 const stopgetDetail = () => {
	   if (detailstartgetDetail.value) {
	     clearInterval(detailstartgetDetail.value)
	     detailstartgetDetail.value = null
	   }
	 }

	const stopPendingTimeouts = () => {
		if (playbackRateTimeoutId) {
			clearTimeout(playbackRateTimeoutId)
			playbackRateTimeoutId = null
		}
		if (playbackRateReadyTimeoutId) {
			clearTimeout(playbackRateReadyTimeoutId)
			playbackRateReadyTimeoutId = null
		}
		if (autoScrollTimer) {
			clearTimeout(autoScrollTimer)
			autoScrollTimer = null
		}
	}

	watch(taskStatus, (val) => {
	  if (val != '2') {
	    startDetailPolling()
	  } else {
	    stopDetailPolling()
	  }
	})

  watch(newResText, (val) => {
	  if (val) {
	    stopgetDetail()
	  } else {
	    startgetDetail()
	  }
	}, { immediate: true })

	const copyToClipboard = (text) => {
		const val = String(text || '').trim()
		if (!val) {
			uni.showToast({ title: '暂无内容', icon: 'none' })
			return
		}
		uni.setClipboardData({
			data: val,
			success() {
				uni.showToast({ title: '已复制', icon: 'none' })
			}
		})
	}

	const copySummaryText = () => {
		copyToClipboard(newResText.value || resText.value)
	}

	const copyMinutesText = () => {
		copyToClipboard(newMinutesText.value || minutesText.value)
	}

	const handleLongPressSummary = () => {
		copySummaryText()
	}

	const handleLongPressMinutes = () => {
		copyMinutesText()
	}

	const handleLongPressSegment = (item) => {
		const text = (item && (item.translatedText || item.segmentText))
			? String(item.translatedText || item.segmentText).trim()
			: ''
		copyToClipboard(text)
	}

	const handleLongPressRoleSegment = (item) => {
		const text = (item && (item.translatedRolesText || item.translatedText || item.segmentText))
			? String(item.translatedRolesText || item.translatedText || item.segmentText).trim()
			: ''
		copyToClipboard(text)
	}

	const copyRawText = () => {
		const list = Array.isArray(meetingSegment.value) ? meetingSegment.value : []
		const text = list
			.map((seg) => (seg?.translatedRolesText ? seg.translatedRolesText : seg?.translatedText ? seg.translatedText : seg?.segmentText) || '')
			.map((t) => String(t).trim())
			.filter(Boolean)
			.join('\n')
		copyToClipboard(text)
	}

	const seekBackward = () => {
		if (!audioUrl.value) {
			uni.showToast({ title: '暂无音频', icon: 'none' })
			return
		}
		if (!innerAudioContext) {
			initAudio()
		}
		if (!innerAudioContext) return
		if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
			uni.showToast({ title: '音频还在加载中，请稍后重试', icon: 'none' })
			return
		}
		const newTime = Math.max(0, audioCurrentTime.value - 10)
		// 真机上需要先暂停再seek再播放，确保跳转生效
		const wasPlaying = isAudioPlaying.value
		innerAudioContext.pause()
		innerAudioContext.seek(newTime)
		if (wasPlaying) {
			innerAudioContext.play()
		}
	}

	const seekForward = () => {
		if (!audioUrl.value) {
			uni.showToast({ title: '暂无音频', icon: 'none' })
			return
		}
		if (!innerAudioContext) {
			initAudio()
		}
		if (!innerAudioContext) return
		if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
			uni.showToast({ title: '音频还在加载中，请稍后重试', icon: 'none' })
			return
		}
		const newTime = Math.min(audioDuration.value, audioCurrentTime.value + 10)
		// 真机上需要先暂停再seek再播放，确保跳转生效
		const wasPlaying = isAudioPlaying.value
		innerAudioContext.pause()
		innerAudioContext.seek(newTime)
		if (wasPlaying) {
			innerAudioContext.play()
		}
	}

	const setPlaybackRate = (rate) => {
		playbackRate.value = rate
		if (!audioUrl.value) {
			uni.showToast({ title: '暂无音频', icon: 'none' })
			return
		}
		if (!innerAudioContext) {
			initAudio()
			// 延迟设置倍速，等待音频初始化完成
			if (playbackRateTimeoutId) {
				clearTimeout(playbackRateTimeoutId)
				playbackRateTimeoutId = null
			}
			playbackRateTimeoutId = setTimeout(() => {
				if (!isPageAlive) return
				if (innerAudioContext) {
					try {
						innerAudioContext.playbackRate = playbackRate.value
					} catch (e) {
						console.log('延迟设置倍速失败', e)
					}
				}
			}, 100)
			return
		}
		
		// 确保音频已经加载完成
		if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
			// 如果音频未就绪，先尝试播放一下再设置倍速
			const wasPlaying = isAudioPlaying.value
			if (!wasPlaying) {
				innerAudioContext.play()
				if (playbackRateReadyTimeoutId) {
					clearTimeout(playbackRateReadyTimeoutId)
					playbackRateReadyTimeoutId = null
				}
				playbackRateReadyTimeoutId = setTimeout(() => {
					if (!isPageAlive) return
					try {
						innerAudioContext.playbackRate = playbackRate.value
						if (!wasPlaying) {
							innerAudioContext.pause()
						}
					} catch (e) {
						console.log('音频就绪后设置倍速失败', e)
					}
				}, 200)
			}
			return
		}
		
		// 立即设置倍速
		try {
			innerAudioContext.playbackRate = playbackRate.value
		} catch (e) {
			uni.showToast({ title: '当前平台不支持倍速播放', icon: 'none' })
		}
	}

  onReady(() => {
    // 获取系统窗口高度
    const systemInfo = uni.getSystemInfoSync()
		systemHeight.value = systemInfo.windowHeight
    nextTick(() => {
      // 获取音频区域和 tabs 区域高度
      uni.createSelectorQuery()
        .select('.video-container')
        .boundingClientRect(rect => {
					videoHeight.value = rect ? rect.height : 0
        })
        .select('.tabs-container')
        .boundingClientRect(rect => {
					tabsHeight.value = rect ? rect.height : 0
          // 计算文本域高度：导航栏 + 音频区域 + tabs
					textareaHeight.value = navBarHeight.value + videoHeight.value + tabsHeight.value
					textHeight.value = systemHeight.value - textareaHeight.value - 70 // 额外减点边距
        })
        .exec()

      // 监听窗口变化
      windowResizeHandler = () => {
        if (!isPageAlive) return
        const newSystemInfo = uni.getSystemInfoSync()
				systemHeight.value = newSystemInfo.windowHeight
				textareaHeight.value = navBarHeight.value + videoHeight.value + tabsHeight.value
				textHeight.value = systemHeight.value - textareaHeight.value - 70
      }
      uni.onWindowResize(windowResizeHandler)
    })
  })
	onMounted(async () => {
		uni.$emit('stopListWatch'); // 通知列表页面停止监听
		uni.$emit('stopHomeWatch'); // 通知列表页面停止监听
		try {
			const res = await uni.getSystemInfo();
			systemHeight.value = res.windowHeight // 注意这里是 windowHeight，不要写成 screenHeight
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

	onHide(() => {
		stopDetailPolling()
		stopgetDetail()
		stopPendingTimeouts()
	})

	onUnload(() => {
		isPageAlive = false
		stopDetailPolling()
		stopgetDetail()
		stopPendingTimeouts()
	})

	onUnmounted(() => {
		isPageAlive = false
		destroyAudio()
		stopDetailPolling()
		stopgetDetail()
		stopPendingTimeouts()
		if (windowResizeHandler) {
			try {
				uni.offWindowResize(windowResizeHandler)
			} catch (e) {}
			windowResizeHandler = null
		}
		if (videoAd) {
			try {
				if (typeof videoAd.offLoad === 'function') videoAd.offLoad()
				if (typeof videoAd.offError === 'function') videoAd.offError()
				if (typeof videoAd.offClose === 'function') videoAd.offClose()
			} catch (e) {}
			videoAd = null
		}
	});
</script>

<style>
	.custom-nav-bar {
		/* position: relative; */
		position: fixed;
		/* 固定在顶部 */
		top: 0;
		left: 0;
		right: 0;
		z-index: 2;
		/* 设置 z-index 确保在其他元素之上 */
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
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 50vw;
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

	.nav-actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
	}

	.nav-action-btn {
		width: 40px;
		height: 40px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		margin: 0;
		border: 1px solid rgba(15, 23, 42, 0.08);
		background-color: rgba(245, 247, 251, 0.9);
		box-sizing: border-box;
	}

	.nav-action-btn::after {
		border: none;
	}

	.nav-action-btn:active {
		transform: scale(0.98);
		opacity: 0.92;
	}

	.nav-action-btn--ghost {
		background-color: transparent;
	}

	.nav-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 8px 16px;
		min-height: 48px;
		box-sizing: border-box;
	}

	.up-tabs_detail {
		padding: 10px;
		/* 添加内边距 */
	}

	.tabs-actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		gap: 6px;
		padding-right: 8px;
	}

	.tab-copy-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		padding: 0 16px 6px 16px;
	}

	.tab-copy-row__spacer {
		flex: 1;
	}

	.tab-copy-btn {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 8px 12px;
		border-radius: 999px;
		border: 1px solid rgba(79, 132, 255, 0.35);
		color: #2b5bd7;
		font-size: 13px;
		line-height: 1;
		background-color: rgba(79, 132, 255, 0.08);
		box-shadow: 0 6px 14px rgba(43, 91, 215, 0.08);
	}

	.tab-copy-btn:active {
		transform: scale(0.98);
		opacity: 0.92;
	}

	.tab-copy-btn__text {
		line-height: 1;
	}

	.up-detail-container {
		position: fixed;
		/* 固定在顶部，位于导航栏下方 */
		/* 使用 CSS 变量，根据导航栏高度调整位置 */
		left: 0;
		right: 0;
		bottom: 0;
		background-color: white;
		/* 设置背景颜色，避免内容滚动到下方时显示异常 */
		z-index: 20;
		/* 设置 z-index 确保在其他元素之上 */
		display: flex;
		flex-direction: column;
	}

	.page-content {
		flex: 1;
		box-sizing: border-box;
		padding-bottom: 70px;
	}

	.content-switch {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 0 20px 4px 20px;
	}

	.content-switch-left {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 10px;
	}

	.content-switch-tab {
		padding: 6px 14px;
		border-radius: 18px;
		background-color: #f5f7fb;
		font-size: 13px;
		color: #606266;
	}

	.content-switch-tab__active {
		background-color: #4f84ff;
		color: #ffffff;
	}

	.content-switch-copy {
		font-size: 13px;
		color: #4f84ff;
		padding: 4px 10px;
		border-radius: 16px;
		border: 1px solid #4f84ff;
	}

	.audio-player {
		margin: 0 16px 10px 16px;
		padding: 10px 16px;
		background-color: #f5f9ff;
		border-radius: 24px;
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
		font-size: 12px;
		color: #303133;
		min-width: 42px;
		text-align: center;
	}

	.audio-player-setting {
		margin-left: 12px;
	}

	.audio-settings-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 9999;
		display: flex;
		align-items: flex-end;
	}

	.audio-settings-panel {
		width: 100%;
		background-color: #ffffff;
		border-radius: 16px 16px 0 0;
		padding: 20px;
		max-height: 70vh;
		overflow-y: auto;
	}

	.audio-settings-header {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.audio-settings-seek {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		gap: 12px;
		margin-top: 12px;
	}

	.audio-seek-btn {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 10px;
		background-color: #f5f7fa;
		border-radius: 8px;
	}

	.audio-seek-text {
		font-size: 14px;
		color: #4f84ff;
	}

	.audio-settings-speed {
		padding: 8px 0;
	}

	.audio-speed-labels {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}

	.audio-speed-label {
		flex: 1;
		padding: 8px 12px;
		text-align: center;
		font-size: 14px;
		color: #606266;
		background-color: #f5f7fb;
		border-radius: 8px;
		transition: all 0.3s;
	}

	.audio-speed-current {
		color: #ffffff;
		background-color: #4f84ff;
		font-weight: 600;
	}

	.audio-settings-footer {
		margin-top: 24px;
		display: flex;
		justify-content: center;
	}

	.audio-settings-cancel {
		padding: 12px 0;
		text-align: center;
		font-size: 14px;
		color: #606266;
	}

	/* .content_detail {
		padding: 0 20px;
	} */

	.detail_text {
		flex: 1;
		/* 自动填充剩余空间 */
		min-height: 100px;
		/* 设置最小高度 */
	}

	.content-hint {
		margin: 6px 10px 0 10px;
		font-size: 12px;
		line-height: 1.5;
		color: #a0a3b0;
	}

	.raw-segment-list {
		padding: 16px 16px 50px 16px;
    	box-sizing: border-box;
	}

	.raw-segment-item {
		margin-bottom: 16px;
	}

	.raw-segment-item--active .raw-segment-bubble {
		background-color: #e3ecff;
		border: 1px solid #4f84ff;
	}

	.raw-segment-meta {
		font-size: 12px;
		color: #909399;
		margin-bottom: 4px;
	}

	.raw-segment-time {
		font-size: 12px;
		color: #a0a3b0;
	}

	.raw-segment-item--active .raw-segment-time {
		background-color: #f0f2f5;
		padding: 2px 6px;
		border-radius: 10px;
		color: #606266;
	}

	.raw-segment-bubble {
		background-color: #f5f7ff;
		border-radius: 8px;
		padding: 10px 12px;
	}

	.raw-segment-bubble--skeleton {
		background-color: #f5f6f8;
		overflow: hidden;
	}

	.raw-segment-skeleton-line {
		height: 10px;
		border-radius: 999px;
		background: linear-gradient(90deg, #f2f3f5 25%, #e5e7ec 37%, #f2f3f5 63%);
		background-size: 400% 100%;
		animation: raw-segment-skeleton-loading 1.4s ease-in-out infinite;
		margin-bottom: 6px;
	}

	.raw-segment-skeleton-line--short {
		width: 40%;
	}

	.raw-segment-skeleton-line--long {
		width: 90%;
	}

	@keyframes raw-segment-skeleton-loading {
		0% {
			background-position: 100% 50%;
		}
		100% {
			background-position: 0 50%;
		}
	}

	.raw-segment-text {
		font-size: 14px;
		line-height: 1.7;
		color: #303133;
	}

	::v-deep .u-textarea--disabled {
		background-color: #fff !important;
	}
	
	::v-deep .zero-markdown-view, .textarea {
		padding: 10px !important;
		position: relative;
		background-color: #fff;
		border-radius: 15px !important;
		margin: 10px 0;
    margin-bottom: 50px;
	}
	
	::v-deep .u-textarea {
		padding: 10px 15px !important;
	}
	
	::v-deep .u-textarea__field {
		letter-spacing: 0.2em;
		word-spacing: 0.1em;
		line-height: 1.75;
		color: #000 !important;
	}

	.segment-textarea {
		margin-bottom: 10px !important;
	}

	::v-deep .segment-textarea .u-textarea__field {
		max-height: 160px;
		overflow-y: auto;
	}
	.ad-gate{
		padding: 20px;
		box-sizing: border-box;
	}

	.more-settings-section {
		margin-top: 6px;
	}

	.more-settings-section__header {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 12px;
		margin-bottom: 12px;
	}

	.more-settings-section__btn {
		flex: 1;
		min-width: 0;
	}

	.more-settings-section__btn ::v-deep .u-button {
		width: 100%;
		height: 40px;
		border-radius: 12px;
		font-size: 14px;
		font-weight: 600;
		box-shadow: 0 8px 18px rgba(79, 132, 255, 0.12);
	}

	.more-settings-section__btn[disabled] ::v-deep .u-button {
		box-shadow: none;
		opacity: 0.6;
	}
</style>