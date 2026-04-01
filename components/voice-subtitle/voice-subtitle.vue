<template>
	<view class="vs-container" ref="vsContainer">
		<scroll-view
			v-if="scrollable"
			class="vs-viewport record-viewport"
			scroll-y
			:style="viewportStyle"
			:scroll-into-view="scrollIntoView"
			scroll-with-animation
			@scroll="onScroll"
		>
			<view class="vs-inner">
				<view
					v-for="(item, idx) in renderLines"
					:key="idx"
					:id="'vs-line-' + idx"
					class="vs-line"
				>
					{{ item }}
				</view>
				<view v-if="currentText" class="vs-line vs-current" id="vs-current">
					{{ currentText }}
				</view>
			</view>
		</scroll-view>
		<view v-else class="vs-viewport">
			<view
				class="vs-inner"
				:style="innerStyle"
				@transitionend="onTransitionEnd"
			>
				<view
					v-for="(item, idx) in renderLines"
					:key="idx"
					class="vs-line"
					:class="{ 'vs-fade': idx === fadeIndex }"
				>
					{{ item }}
				</view>
				<view v-if="currentText" class="vs-line vs-current">
					{{ currentText }}
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'VoiceSubtitle',
	props: {
		scrollable: { type: Boolean, default: false },
		heightRpx: { type: Number, default: 260 },
		maxLines: { type: Number, default: 3 },
		lineHeightRpx: { type: Number, default: 52 },
		animDelayMs: { type: Number, default: 120 },
		animDurationMs: { type: Number, default: 220 }
	},
	data() {
		return {
			lines: [],
			currentText: '',
			containerHeightPx: 0,
			_isAnimating: false,
			_translateY: 0,
			_withTransition: false,
			renderLines: [],
			scrollIntoView: '',
			autoScroll: true,
			_scrollTimer: null
		}
	},
	computed: {
		_linePx() {
			try {
				return uni.upx2px(this.lineHeightRpx)
			} catch (e) {
				return 24
			}
		},
		// viewportStyle() {
		// 	const lines = (Number(this.maxLines) || 3) + 1
		// 	const lhRpx = Number(this.lineHeightRpx) || 52
		// 	let lhPx = 24
		// 	try {
		// 		lhPx = uni.upx2px(lhRpx)
		// 	} catch (e) {}
		// 	const extraPx = Math.max(6, Math.round(lhPx * 0.25))
		// 	return {
		// 		height: `${Math.max(1, lines) * Math.max(1, lhPx) + extraPx}px`
		// 	}
		// },
		fadeIndex() {
			const exceed = this.renderLines && this.renderLines.length > this.maxLines
			return exceed && this._isAnimating ? 0 : -1
		},
		innerStyle() {
			const duration = this._withTransition ? this.animDurationMs : 0
			return {
				transform: `translate3d(0, ${this._translateY}px, 0)` ,
				transition: `transform ${duration}ms ease`
			}
		},
		viewportStyle() {
			if (this.containerHeightPx > 0) {
				return {
					height: `${this.containerHeightPx}px`,
					maxHeight: `${this.containerHeightPx}px`
				}
			}
			const h = Number(this.heightRpx) || 260
			return {
				height: `${Math.max(1, h)}rpx`,
				maxHeight: `${Math.max(1, h)}rpx`
			}
		}
	},
	created() {
		this.renderLines = this.lines.slice(0)
	},
	mounted() {
		this.$nextTick(() => {
			this._updateContainerHeight()
			setTimeout(() => {
				this._updateContainerHeight()
			}, 50)
		})
	},
	methods: {
		_scrollTo(id) {
			if (!this.scrollable) return
			if (!this.autoScroll) return
			if (!id) return
			this.scrollIntoView = ''
			this.$nextTick(() => {
				this.scrollIntoView = id
			})
		},
		_updateContainerHeight() {
			try {
				const q = uni.createSelectorQuery().in(this)
				q.select('.vs-container').boundingClientRect(rect => {
					const h = rect && rect.height ? Math.round(rect.height) : 0
					if (h > 0) this.containerHeightPx = h
				}).exec()
			} catch (e) {}
		},
		onScroll() {
			this.autoScroll = false
			try {
				if (this._scrollTimer) clearTimeout(this._scrollTimer)
			} catch (e) {}
			this._scrollTimer = setTimeout(() => {
				this.autoScroll = true
			}, 2500)
		},
		setCurrentText(text) {
			this.currentText = text || ''
			if (this.scrollable && this.currentText && this.autoScroll) {
				this._scrollTo('vs-current')
			}
		},
		pushLine(text) {
			this._commitLine(text)
		},
		_resolveText(payload) {
			if (!payload) return ''
			if (typeof payload === 'string') return payload
			if (typeof payload.result === 'string') return payload.result
			if (typeof payload.text === 'string') return payload.text
			if (payload.result && typeof payload.result.text === 'string') return payload.result.text
			return ''
		},
		_resolveIsFinal(payload) {
			if (!payload) return false
			if (payload.is_final === true || payload.final === true) return true
			if (payload.result && (payload.result.is_final === true || payload.result.final === true)) return true
			return false
		},
		_resolveSliceType(payload) {
			if (!payload) return undefined
			if (typeof payload.slice_type === 'number') return payload.slice_type
			if (payload.result && typeof payload.result.slice_type === 'number') return payload.result.slice_type
			return undefined
		},
		_resolveIsEnd(payload) {
			if (!payload) return false
			if (payload.is_end === true || payload.end === true) return true
			if (payload.result && (payload.result.is_end === true || payload.result.end === true)) return true
			return false
		},

		pushAsrResult(payload) {
			const sliceType = this._resolveSliceType(payload)
			const isFinal = this._resolveIsFinal(payload)
			const isEnd = this._resolveIsEnd(payload)
			const text = this._resolveText(payload)

			if (isEnd) {
				this.currentText = ''
				return
			}

			if (sliceType === 0 && !isFinal) {
				this.currentText = text
				return
			}

			if (sliceType === 1 && isFinal) {
				this._commitLine(text)
				return
			}

			if (sliceType === undefined) {
				if (!isFinal) {
					this.currentText = text
					return
				}
				this._commitLine(text)
			}
		},

		_commitLine(text) {
			const t = (text || '').trim()
			if (!t) {
				this.currentText = ''
				return
			}

			this.currentText = ''
			if (this.scrollable) {
				this.lines = this.lines.concat([t])
				this.renderLines = this.lines.slice(0)
				if (this.autoScroll) {
					this._scrollTo('vs-line-' + (this.renderLines.length - 1))
				}
				return
			}

			if (this._isAnimating) {
				const nextLines = this.lines.concat([t]).slice(-this.maxLines)
				this.lines = nextLines
				this.renderLines = this.lines.slice(0)
				return
			}

			const prev = this.lines.slice(-this.maxLines)
			const combined = prev.concat([t])
			this.renderLines = combined

			if (combined.length <= 1) {
				this.lines = combined.slice(-this.maxLines)
				this.renderLines = this.lines.slice(0)
				return
			}

			this._isAnimating = true
			this._withTransition = false
			this._translateY = 0

			setTimeout(() => {
				this._withTransition = true
				this._translateY = -this._linePx
			}, this.animDelayMs)
		},

		onTransitionEnd() {
			if (!this._isAnimating) return
			this._isAnimating = false

			this.lines = this.renderLines.slice(-this.maxLines)

			this._withTransition = false
			this._translateY = 0
			this.renderLines = this.lines.slice(0)
		},

		clear() {
			this.lines = []
			this.renderLines = []
			this.currentText = ''
			this._isAnimating = false
			this._withTransition = false
			this._translateY = 0
			this.scrollIntoView = ''
			this.autoScroll = true
			try {
				if (this._scrollTimer) clearTimeout(this._scrollTimer)
			} catch (e) {}
			this._scrollTimer = null
		}
	}
}
</script>

<style scoped>
.vs-container {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	background: transparent;
	border-radius: 16rpx;
	padding: 0;
	box-sizing: border-box;
	border: 0;
	backdrop-filter: none;
	box-shadow: none;
}

.vs-viewport {
	flex: 1;
	min-height: 0;
	overflow: hidden;
}

.vs-inner {
	will-change: transform;
}

.vs-line {
	font-size: 32rpx;
	color: rgba(17, 17, 17, 0.88);
	line-height: 50rpx;
	opacity: 1;
}

.vs-fade {
	animation: vs-line-fade-out 220ms ease forwards;
}

.vs-current {
	font-weight: 700;
	opacity: 1;
	color: rgba(0, 0, 0, 0.92);
	text-shadow: none;
	animation: none;
}

@keyframes vs-line-fade-out {
	0% {
		opacity: 1;
	}
	100% {
		opacity: 0;
	}
}
</style>
