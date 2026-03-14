<template>
	<view class="vs-container">
		<view class="vs-viewport">
			<view
				class="vs-inner"
				:style="innerStyle"
				@transitionend="onTransitionEnd"
			>
				<view
					v-for="(item, idx) in renderLines"
					:key="idx"
					class="vs-line"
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
		maxLines: { type: Number, default: 3 },
		lineHeightRpx: { type: Number, default: 52 },
		animDelayMs: { type: Number, default: 120 },
		animDurationMs: { type: Number, default: 220 }
	},
	data() {
		return {
			lines: [],
			currentText: '',
			_isAnimating: false,
			_translateY: 0,
			_withTransition: false,
			renderLines: []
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
		innerStyle() {
			const duration = this._withTransition ? this.animDurationMs : 0
			return {
				transform: `translate3d(0, ${this._translateY}px, 0)` ,
				transition: `transform ${duration}ms ease`
			}
		}
	},
	created() {
		this.renderLines = this.lines.slice(0)
	},
	methods: {
		setCurrentText(text) {
			this.currentText = text || ''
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
		}
	}
}
</script>

<style scoped>
.vs-container {
	width: 100%;
	background: linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.58) 100%);
	border-radius: 16rpx;
	padding: 18rpx 18rpx 16rpx;
	box-sizing: border-box;
	border: 1rpx solid rgba(255, 255, 255, 0.10);
	backdrop-filter: blur(6px);
	box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.18);
}

.vs-viewport {
	height: 240rpx;
	overflow: hidden;
}

.vs-inner {
	will-change: transform;
}

.vs-line {
	font-size: 32rpx;
	color: rgba(255, 255, 255, 0.9);
	line-height: 50rpx;
	opacity: 0.9;
}

.vs-current {
	font-weight: 700;
	opacity: 1;
	color: rgba(255, 255, 255, 1);
	text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.35);
}
</style>
