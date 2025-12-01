"use strict";
const common_vendor = require("../../common/vendor.js");
const store_index = require("../../store/index.js");
const utils_auth = require("../../utils/auth.js");
const api_index = require("../../api/index.js");
if (!Array) {
  const _easycom_up_icon2 = common_vendor.resolveComponent("up-icon");
  const _easycom_up_button2 = common_vendor.resolveComponent("up-button");
  const _easycom_up_tabs2 = common_vendor.resolveComponent("up-tabs");
  const _easycom_up_textarea2 = common_vendor.resolveComponent("up-textarea");
  const _easycom_zero_markdown_view2 = common_vendor.resolveComponent("zero-markdown-view");
  (_easycom_up_icon2 + _easycom_up_button2 + _easycom_up_tabs2 + _easycom_up_textarea2 + _easycom_zero_markdown_view2)();
}
const _easycom_up_icon = () => "../../uni_modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_up_button = () => "../../uni_modules/uview-plus/components/u-button/u-button.js";
const _easycom_up_tabs = () => "../../uni_modules/uview-plus/components/u-tabs/u-tabs.js";
const _easycom_up_textarea = () => "../../uni_modules/uview-plus/components/u-textarea/u-textarea.js";
const _easycom_zero_markdown_view = () => "../../uni_modules/zero-markdown-view/components/zero-markdown-view/zero-markdown-view.js";
if (!Math) {
  (_easycom_up_icon + _easycom_up_button + _easycom_up_tabs + _easycom_up_textarea + _easycom_zero_markdown_view + AiQaBtn)();
}
const AiQaBtn = () => "../../components/ai-qa-btn/ai-qa-btn.js";
const _sfc_main = {
  __name: "detail",
  setup(__props) {
    const navBarHeight = common_vendor.ref(0);
    const userStore = store_index.useAuthStore();
    const taskId = common_vendor.ref("");
    const taskName = common_vendor.ref("");
    const taskStatus = common_vendor.ref("");
    const resText = common_vendor.ref(
      "仅嗯嗯两个简单表述，信息过少，没有具体会议相关内容。请你提供实际的会议录音转文字内容、会议主题等相关信息，以便我提炼关键信息、形成会议纪要。"
    );
    const newResText = common_vendor.ref("");
    const rawText = common_vendor.ref("");
    const isEditContent = common_vendor.ref(false);
    const list1 = common_vendor.reactive([
      {
        name: "总结"
      },
      {
        name: "字幕"
      }
      // { name: '思维导图' },
    ]);
    const currentIndex = common_vendor.ref(0);
    const showResult = common_vendor.ref(0);
    common_vendor.ref(null);
    const textareaHeight = common_vendor.ref(0);
    const textHeight = common_vendor.ref(0);
    const tabsHeight = common_vendor.ref(0);
    const videoHeight = common_vendor.ref(0);
    const systemHeight = common_vendor.ref(0);
    const audioUrl = common_vendor.ref("");
    let innerAudioContext = null;
    const isAudioPlaying = common_vendor.ref(false);
    const audioDuration = common_vendor.ref(0);
    const audioCurrentTime = common_vendor.ref(0);
    const audioProgress = common_vendor.ref(0);
    const pendingSeekTime = common_vendor.ref(null);
    const contentTab = common_vendor.ref("opt");
    const activeSegmentId = common_vendor.ref(null);
    const activeSegmentAnchor = common_vendor.computed(
      () => activeSegmentId.value ? "seg-" + activeSegmentId.value : ""
    );
    const mindDataObj = common_vendor.ref();
    const mindData = common_vendor.ref();
    const showMindMap = common_vendor.ref(true);
    const meetingSegment = common_vendor.ref([]);
    const showAudioSettings = common_vendor.ref(false);
    common_vendor.ref(false);
    const playbackRate = common_vendor.ref(1);
    const detailIntervalId = common_vendor.ref(null);
    common_vendor.onLoad((options) => {
      if (!utils_auth.getToken()) {
        common_vendor.index.navigateTo({
          url: "/pages/login"
        });
        return;
      }
      currentIndex.value = 0;
      showResult.value = 0;
      if (options.taskId) {
        taskId.value = options.taskId;
        taskName.value = options.taskName || "";
        mindData.value = options.taskMindMap ? JSON.parse(options.taskMindMap) : null;
        mindDataObj.value = options.taskMindXxcMap ? JSON.parse(options.taskMindXxcMap) : null;
        loadTaskDetail(taskId.value);
        getMeetingSegment(taskId.value);
      }
      if (options.audioUrl) {
        audioUrl.value = decodeURIComponent(options.audioUrl);
        initAudio();
      }
    });
    const seekToSegment = (item) => {
      if (!item)
        return;
      const start = parseSegmentTime(item.segmentStartTime);
      if (item.segmentId != null) {
        activeSegmentId.value = item.segmentId;
      }
      if (!audioUrl.value) {
        common_vendor.index.showToast({
          title: "音频还在加载中，请稍后重试",
          icon: "none"
        });
        return;
      }
      if (!innerAudioContext) {
        initAudio();
      }
      if (!innerAudioContext)
        return;
      if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
        pendingSeekTime.value = start;
        innerAudioContext.play();
        return;
      }
      pendingSeekTime.value = null;
      innerAudioContext.pause();
      innerAudioContext.seek(start);
      innerAudioContext.play();
    };
    const goBack = () => {
      common_vendor.index.switchTab({
        url: "/pages/list/index"
      });
      closeMindBox();
    };
    const loadTaskDetail = async (id) => {
      await getDetail(id);
    };
    const click = (item) => {
      currentIndex.value = item.index;
      if (item.index === 0) {
        showResult.value = 0;
        contentTab.value = "opt";
      } else if (item.index === 1) {
        showResult.value = 0;
        contentTab.value = "raw";
      }
    };
    const showIsEdit = () => {
      isEditContent.value = !isEditContent.value;
      resText.value = newResText.value;
    };
    const saveContent = async () => {
      const {
        data
      } = await api_index.updateAiTask({
        userId: userStore.userId,
        taskId: taskId.value,
        taskSummary: resText.value
      });
      if (data.code == 200) {
        common_vendor.index.showToast({
          title: "修改成功",
          icon: "none"
        });
        await getDetail(taskId.value);
        isEditContent.value = false;
      } else {
        common_vendor.index.showToast({
          title: data.msg,
          icon: "fail",
          icon: "none"
        });
      }
    };
    const gotoMind = () => {
      common_vendor.index.navigateTo({
        url: "/pages/list/MindMap?mindData=" + taskId.value + "&userId=" + userStore.userId
      });
    };
    const getDetail = async (id) => {
      const res = await api_index.getAiTask(id);
      if (res.data.code == 200) {
        const detail = res.data.data || {};
        rawText.value = detail.taskRawContent || detail.taskContent;
        taskStatus.value = detail.taskStatus;
        resText.value = detail.taskSummary;
        newResText.value = resText.value;
        audioUrl.value = detail.ossUrl || audioUrl.value;
        if (audioUrl.value) {
          if (innerAudioContext) {
            innerAudioContext.src = audioUrl.value;
          } else {
            initAudio();
          }
        }
      } else {
        uToastRef.value.show({
          type: "error",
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
    const initAudio = () => {
      if (!audioUrl.value || innerAudioContext)
        return;
      innerAudioContext = common_vendor.index.createInnerAudioContext();
      innerAudioContext.src = audioUrl.value;
      innerAudioContext.obeyMuteSwitch = false;
      if (playbackRate.value !== 1) {
        try {
          innerAudioContext.playbackRate = playbackRate.value;
        } catch (e) {
          common_vendor.index.__f__("log", "at pages/list/detail.vue:472", "设置初始倍速失败", e);
        }
      }
      innerAudioContext.onCanplay(() => {
        if (pendingSeekTime.value != null) {
          innerAudioContext.seek(pendingSeekTime.value);
          pendingSeekTime.value = null;
        }
        if (playbackRate.value !== 1) {
          try {
            innerAudioContext.playbackRate = playbackRate.value;
          } catch (e) {
            common_vendor.index.__f__("log", "at pages/list/detail.vue:485", "onCanplay 设置倍速失败", e);
          }
        }
      });
      innerAudioContext.onPlay(() => {
        isAudioPlaying.value = true;
      });
      innerAudioContext.onPause(() => {
        isAudioPlaying.value = false;
      });
      innerAudioContext.onStop(() => {
        isAudioPlaying.value = false;
        audioCurrentTime.value = 0;
        audioProgress.value = 0;
      });
      innerAudioContext.onEnded(() => {
        isAudioPlaying.value = false;
        audioCurrentTime.value = 0;
        audioProgress.value = 0;
        activeSegmentId.value = null;
      });
      innerAudioContext.onTimeUpdate(() => {
        audioDuration.value = innerAudioContext.duration || 0;
        audioCurrentTime.value = innerAudioContext.currentTime || 0;
        if (audioDuration.value) {
          audioProgress.value = Math.round(audioCurrentTime.value / audioDuration.value * 100);
        }
        const current = audioCurrentTime.value || 0;
        let foundId = null;
        if (Array.isArray(meetingSegment.value) && meetingSegment.value.length) {
          for (const seg of meetingSegment.value) {
            const start = parseSegmentTime(seg.segmentStartTime);
            const end = parseSegmentTime(seg.segmentEndTime);
            if (current >= start && current < end) {
              foundId = seg.segmentId;
              break;
            }
          }
        }
        activeSegmentId.value = foundId;
      });
    };
    const destroyAudio = () => {
      if (innerAudioContext) {
        innerAudioContext.stop();
        innerAudioContext.destroy();
        innerAudioContext = null;
      }
    };
    const toggleAudioPlay = () => {
      if (!audioUrl.value) {
        common_vendor.index.showToast({
          title: "暂无音频",
          icon: "none"
        });
        return;
      }
      if (!innerAudioContext) {
        initAudio();
      }
      if (!innerAudioContext)
        return;
      if (isAudioPlaying.value) {
        innerAudioContext.pause();
      } else {
        innerAudioContext.play();
      }
    };
    const onAudioSeek = (e) => {
      if (!innerAudioContext || !audioDuration.value)
        return;
      const val = e.detail.value || 0;
      const time = audioDuration.value * val / 100;
      innerAudioContext.seek(time);
    };
    const formatAudioTime = (val) => {
      const seconds = Math.floor(val || 0);
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      const mm = m < 10 ? "0" + m : "" + m;
      const ss = s < 10 ? "0" + s : "" + s;
      return mm + ":" + ss;
    };
    const formatSegmentDisplayTime = (val) => {
      const seconds = Math.floor(parseSegmentTime(val) || 0);
      const h = Math.floor(seconds / 3600);
      const m = Math.floor(seconds % 3600 / 60);
      const s = seconds % 60;
      const mm = m < 10 ? "0" + m : "" + m;
      const ss = s < 10 ? "0" + s : "" + s;
      if (h <= 0) {
        return mm + ":" + ss;
      }
      const hh = h < 10 ? "0" + h : "" + h;
      return hh + ":" + mm + ":" + ss;
    };
    const parseSegmentTime = (val) => {
      if (val === null || val === void 0 || val === "")
        return 0;
      if (typeof val === "number")
        return val;
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (!trimmed)
          return 0;
        const num = Number(trimmed);
        if (!Number.isNaN(num))
          return num;
        const parts = trimmed.split(":").map((p) => Number(p));
        if (parts.some((n) => Number.isNaN(n)))
          return 0;
        if (parts.length === 3) {
          return parts[0] * 3600 + parts[1] * 60 + parts[2];
        }
        if (parts.length === 2) {
          return parts[0] * 60 + parts[1];
        }
      }
      return 0;
    };
    const getMeetingSegment = async () => {
      const res = await api_index.getmeetingSegment({ taskId: taskId.value });
      if (res.data.code == 200) {
        meetingSegment.value = res.data.rows;
      } else {
        uToastRef.value.show({
          type: "error",
          icon: false,
          message: res.data.msg,
          title: res.data.msg
        });
      }
    };
    const startDetailPolling = () => {
      if (detailIntervalId.value || !taskId.value)
        return;
      detailIntervalId.value = setInterval(async () => {
        try {
          await getDetail(taskId.value);
          await getMeetingSegment();
        } catch (e) {
          common_vendor.index.__f__("error", "at pages/list/detail.vue:643", "轮询任务详情失败", e);
        }
      }, 3e3);
    };
    const stopDetailPolling = () => {
      if (detailIntervalId.value) {
        clearInterval(detailIntervalId.value);
        detailIntervalId.value = null;
      }
    };
    common_vendor.watch(taskStatus, (val) => {
      if (val != "2") {
        startDetailPolling();
      } else {
        stopDetailPolling();
      }
    });
    const seekBackward = () => {
      if (!audioUrl.value) {
        common_vendor.index.showToast({ title: "暂无音频", icon: "none" });
        return;
      }
      if (!innerAudioContext) {
        initAudio();
      }
      if (!innerAudioContext)
        return;
      if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
        common_vendor.index.showToast({ title: "音频还在加载中，请稍后重试", icon: "none" });
        return;
      }
      const newTime = Math.max(0, audioCurrentTime.value - 10);
      const wasPlaying = isAudioPlaying.value;
      innerAudioContext.pause();
      innerAudioContext.seek(newTime);
      if (wasPlaying) {
        innerAudioContext.play();
      }
    };
    const seekForward = () => {
      if (!audioUrl.value) {
        common_vendor.index.showToast({ title: "暂无音频", icon: "none" });
        return;
      }
      if (!innerAudioContext) {
        initAudio();
      }
      if (!innerAudioContext)
        return;
      if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
        common_vendor.index.showToast({ title: "音频还在加载中，请稍后重试", icon: "none" });
        return;
      }
      const newTime = Math.min(audioDuration.value, audioCurrentTime.value + 10);
      const wasPlaying = isAudioPlaying.value;
      innerAudioContext.pause();
      innerAudioContext.seek(newTime);
      if (wasPlaying) {
        innerAudioContext.play();
      }
    };
    const setPlaybackRate = (rate) => {
      playbackRate.value = rate;
      if (!audioUrl.value) {
        common_vendor.index.showToast({ title: "暂无音频", icon: "none" });
        return;
      }
      if (!innerAudioContext) {
        initAudio();
        setTimeout(() => {
          if (innerAudioContext) {
            try {
              innerAudioContext.playbackRate = playbackRate.value;
              common_vendor.index.__f__("log", "at pages/list/detail.vue:722", "延迟设置倍速至:", playbackRate.value);
            } catch (e) {
              common_vendor.index.__f__("log", "at pages/list/detail.vue:724", "延迟设置倍速失败", e);
            }
          }
        }, 100);
        return;
      }
      if (!audioDuration.value || Number.isNaN(audioDuration.value)) {
        const wasPlaying = isAudioPlaying.value;
        if (!wasPlaying) {
          innerAudioContext.play();
          setTimeout(() => {
            try {
              innerAudioContext.playbackRate = playbackRate.value;
              common_vendor.index.__f__("log", "at pages/list/detail.vue:740", "音频就绪后设置倍速至:", playbackRate.value);
              if (!wasPlaying) {
                innerAudioContext.pause();
              }
            } catch (e) {
              common_vendor.index.__f__("log", "at pages/list/detail.vue:745", "音频就绪后设置倍速失败", e);
            }
          }, 200);
        }
        return;
      }
      try {
        innerAudioContext.playbackRate = playbackRate.value;
        common_vendor.index.__f__("log", "at pages/list/detail.vue:755", "倍速已切换至:", playbackRate.value);
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/list/detail.vue:757", "当前平台不支持倍速播放", e);
        common_vendor.index.showToast({ title: "当前平台不支持倍速播放", icon: "none" });
      }
    };
    common_vendor.onReady(() => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      systemHeight.value = systemInfo.windowHeight;
      common_vendor.nextTick$1(() => {
        common_vendor.index.createSelectorQuery().select(".video-container").boundingClientRect((rect) => {
          videoHeight.value = rect ? rect.height : 0;
        }).select(".tabs-container").boundingClientRect((rect) => {
          tabsHeight.value = rect ? rect.height : 0;
          textareaHeight.value = navBarHeight.value + videoHeight.value + tabsHeight.value;
          textHeight.value = systemHeight.value - textareaHeight.value - 70;
        }).exec();
        common_vendor.index.onWindowResize(() => {
          const newSystemInfo = common_vendor.index.getSystemInfoSync();
          systemHeight.value = newSystemInfo.windowHeight;
          textareaHeight.value = navBarHeight.value + videoHeight.value + tabsHeight.value;
          textHeight.value = systemHeight.value - textareaHeight.value - 70;
        });
      });
    });
    common_vendor.onMounted(async () => {
      common_vendor.index.$emit("stopListWatch");
      common_vendor.index.$emit("stopHomeWatch");
      try {
        const res = await common_vendor.index.getSystemInfo();
        systemHeight.value = res.windowHeight;
        const statusBarHeight = res.statusBarHeight;
        const defaultNavBarHeight = res.platform === "ios" ? 44 : 48;
        navBarHeight.value = statusBarHeight + defaultNavBarHeight;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/list/detail.vue:805", "获取设备信息失败:", error);
      }
    });
    common_vendor.onShareAppMessage(() => {
      const title = taskName.value ? taskName.value.slice(0, -4) + " - 会议纪要" : "会议纪要详情";
      const id = taskId.value || "";
      return {
        title,
        path: `/pages/list/detail?taskId=${id}`
      };
    });
    common_vendor.onShareTimeline(() => {
      const title = taskName.value ? taskName.value.slice(0, -4) + " - 会议纪要" : "会议纪要详情";
      const id = taskId.value || "";
      return {
        title,
        query: `taskId=${id}`
      };
    });
    common_vendor.onUnmounted(() => {
      destroyAudio();
      stopDetailPolling();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(goBack),
        b: common_vendor.p({
          size: "20",
          bold: true,
          name: "close"
        }),
        c: navBarHeight.value + "px",
        d: common_vendor.o(toggleAudioPlay),
        e: common_vendor.p({
          name: isAudioPlaying.value ? "pause-circle-fill" : "play-circle-fill",
          color: "#007aff",
          size: "32",
          bold: true
        }),
        f: common_vendor.t(formatAudioTime(audioCurrentTime.value)),
        g: audioProgress.value,
        h: common_vendor.o(onAudioSeek),
        i: common_vendor.t(formatAudioTime(audioDuration.value)),
        j: common_vendor.o(($event) => showAudioSettings.value = true),
        k: common_vendor.p({
          name: "setting",
          color: "#606266",
          size: "20"
        }),
        l: navBarHeight.value + "px",
        m: contentTab.value !== "raw" && isEditContent.value
      }, contentTab.value !== "raw" && isEditContent.value ? {
        n: common_vendor.o(saveContent),
        o: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: ""
        })
      } : {}, {
        p: contentTab.value !== "raw"
      }, contentTab.value !== "raw" ? {
        q: common_vendor.t(isEditContent.value ? "返回" : "编辑"),
        r: common_vendor.o(showIsEdit),
        s: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: ""
        })
      } : {}, {
        t: !isEditContent.value
      }, !isEditContent.value ? {
        v: common_vendor.o(gotoMind),
        w: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: "思维导图"
        })
      } : {}, {
        x: common_vendor.o(click),
        y: common_vendor.p({
          current: currentIndex.value,
          list: list1,
          activeStyle: {
            color: "#303133",
            fontWeight: "bold",
            transform: "scale(1.05)"
          },
          inactiveStyle: {
            color: "#606266",
            fontWeight: "bold",
            transform: "scale(1)"
          }
        }),
        z: navBarHeight.value + videoHeight.value + "px",
        A: isEditContent.value
      }, isEditContent.value ? {
        B: common_vendor.o(($event) => resText.value = $event),
        C: common_vendor.p({
          placeholder: "展示结果",
          border: "bottom",
          height: textHeight.value,
          maxlength: -1,
          modelValue: resText.value
        })
      } : {
        D: common_vendor.p({
          markdown: newResText.value
        })
      }, {
        E: taskStatus.value == "2",
        F: taskStatus.value != "2",
        G: showResult.value == 0 && contentTab.value !== "raw",
        H: contentTab.value === "raw"
      }, contentTab.value === "raw" ? {
        I: common_vendor.f(meetingSegment.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(formatSegmentDisplayTime(item.segmentStartTime)),
            b: common_vendor.t(formatSegmentDisplayTime(item.segmentEndTime)),
            c: common_vendor.t(item.segmentText),
            d: item.segmentStatus == "COMPLETED",
            e: item.segmentStatus != "COMPLETED",
            f: item.segmentId,
            g: item.segmentId === activeSegmentId.value ? 1 : "",
            h: "seg-" + item.segmentId,
            i: common_vendor.o(($event) => seekToSegment(item), item.segmentId)
          };
        }),
        J: activeSegmentAnchor.value
      } : {}, {
        K: textareaHeight.value + "px",
        L: common_vendor.p({
          ["task-id"]: taskId.value
        }),
        M: showAudioSettings.value
      }, showAudioSettings.value ? {
        N: common_vendor.o(($event) => showAudioSettings.value = false),
        O: common_vendor.p({
          name: "close",
          size: "20",
          color: "#303133"
        }),
        P: common_vendor.p({
          name: "arrow-left",
          size: "16",
          color: "#007aff"
        }),
        Q: common_vendor.o(seekBackward),
        R: common_vendor.p({
          name: "arrow-right",
          size: "16",
          color: "#007aff"
        }),
        S: common_vendor.o(seekForward),
        T: playbackRate.value === 0.8 ? 1 : "",
        U: common_vendor.o(($event) => setPlaybackRate(0.8)),
        V: playbackRate.value === 1 ? 1 : "",
        W: common_vendor.o(($event) => setPlaybackRate(1)),
        X: playbackRate.value === 1.25 ? 1 : "",
        Y: common_vendor.o(($event) => setPlaybackRate(1.25)),
        Z: playbackRate.value === 1.5 ? 1 : "",
        aa: common_vendor.o(($event) => setPlaybackRate(1.5)),
        ab: playbackRate.value === 2 ? 1 : "",
        ac: common_vendor.o(($event) => setPlaybackRate(2)),
        ad: common_vendor.o(($event) => showAudioSettings.value = false),
        ae: common_vendor.o(() => {
        }),
        af: common_vendor.o(($event) => showAudioSettings.value = false)
      } : {});
    };
  }
};
_sfc_main.__runtimeHooks = 6;
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/list/detail.js.map
