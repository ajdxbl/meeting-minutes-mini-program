"use strict";
const common_vendor = require("../../common/vendor.js");
const store_index = require("../../store/index.js");
const utils_auth = require("../../utils/auth.js");
const api_index = require("../../api/index.js");
if (!Array) {
  const _easycom_up_icon2 = common_vendor.resolveComponent("up-icon");
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _easycom_up_button2 = common_vendor.resolveComponent("up-button");
  const _easycom_up_tabs2 = common_vendor.resolveComponent("up-tabs");
  const _easycom_up_textarea2 = common_vendor.resolveComponent("up-textarea");
  const _easycom_zero_markdown_view2 = common_vendor.resolveComponent("zero-markdown-view");
  (_easycom_up_icon2 + _easycom_uni_icons2 + _easycom_up_button2 + _easycom_up_tabs2 + _easycom_up_textarea2 + _easycom_zero_markdown_view2)();
}
const _easycom_up_icon = () => "../../uni_modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _easycom_up_button = () => "../../uni_modules/uview-plus/components/u-button/u-button.js";
const _easycom_up_tabs = () => "../../uni_modules/uview-plus/components/u-tabs/u-tabs.js";
const _easycom_up_textarea = () => "../../uni_modules/uview-plus/components/u-textarea/u-textarea.js";
const _easycom_zero_markdown_view = () => "../../uni_modules/zero-markdown-view/components/zero-markdown-view/zero-markdown-view.js";
if (!Math) {
  (_easycom_up_icon + _easycom_uni_icons + _easycom_up_button + _easycom_up_tabs + _easycom_up_textarea + _easycom_zero_markdown_view + AiQaBtn)();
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
    const minutesText = common_vendor.ref("");
    const newMinutesText = common_vendor.ref("");
    const list1 = common_vendor.reactive([
      {
        name: "总结"
      },
      {
        name: "字幕"
      },
      { name: "纪要" }
    ]);
    const currentIndex = common_vendor.ref(1);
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
    const contentTab = common_vendor.ref("raw");
    const activeSegmentId = common_vendor.ref(null);
    common_vendor.computed(
      () => activeSegmentId.value ? "seg-" + activeSegmentId.value : ""
    );
    const mindDataObj = common_vendor.ref();
    const mindData = common_vendor.ref();
    const showMindMap = common_vendor.ref(true);
    const meetingSegment = common_vendor.ref([]);
    const showAudioSettings = common_vendor.ref(false);
    const showMore = common_vendor.ref(false);
    common_vendor.ref(false);
    const playbackRate = common_vendor.ref(1);
    const detailIntervalId = common_vendor.ref(null);
    const detailstartgetDetail = common_vendor.ref(null);
    const createTime = common_vendor.ref();
    const isMyInfo = common_vendor.ref(true);
    const tabList = common_vendor.computed(() => {
      if (createTime.value === false) {
        return [
          {
            name: "总结"
          }
        ];
      }
      return list1;
    });
    const contentScrollHeight = common_vendor.computed(() => {
      const h = systemHeight.value - textareaHeight.value;
      return h > 0 ? h : 0;
    });
    common_vendor.onLoad((options) => {
      const safeJsonParse = (val) => {
        if (val == null)
          return null;
        if (typeof val !== "string")
          return val;
        const trimmed = val.trim();
        if (!trimmed)
          return null;
        let text = trimmed;
        try {
          text = decodeURIComponent(text);
        } catch (e) {
        }
        try {
          return JSON.parse(text);
        } catch (e) {
          common_vendor.index.__f__("warn", "at pages/list/detail.vue:396", "[detail] route json parse failed", {
            message: e == null ? void 0 : e.message,
            input: text.length > 200 ? text.slice(0, 200) + "..." : text
          });
          return null;
        }
      };
      if (!utils_auth.getToken()) {
        common_vendor.index.navigateTo({
          url: "/pages/login"
        });
        return;
      }
      currentIndex.value = 1;
      contentTab.value = "raw";
      if (options.taskId) {
        taskId.value = options.taskId;
        taskName.value = options.taskName || "";
        mindData.value = safeJsonParse(options.taskMindMap);
        mindDataObj.value = safeJsonParse(options.taskMindXxcMap);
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
      const pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
      if (pages && pages.length > 1) {
        common_vendor.index.navigateBack();
      } else {
        common_vendor.index.switchTab({
          url: "/pages/list/index"
        });
      }
      closeMindBox();
    };
    const goToAttachments = () => {
      if (!taskId.value) {
        common_vendor.index.showToast({ title: "taskId 缺失", icon: "none" });
        return;
      }
      showMore.value = false;
      common_vendor.index.navigateTo({
        url: "/pages/list/attachments?taskId=" + encodeURIComponent(taskId.value)
      });
    };
    const loadTaskDetail = async (id) => {
      await getDetail(id);
    };
    const click = (item) => {
      currentIndex.value = item.index;
      if (item.index === 0) {
        contentTab.value = "opt";
      } else if (item.index === 1) {
        contentTab.value = "raw";
      } else if (item.index === 2) {
        contentTab.value = "nmt";
      }
    };
    const showIsEdit = () => {
      isEditContent.value = !isEditContent.value;
      resText.value = newResText.value;
    };
    const saveContent = async () => {
      if (contentTab.value === "opt" || contentTab.value === "nmt") {
        const { data } = await api_index.updateAiTask({
          userId: userStore.userId,
          taskId: taskId.value,
          taskSummary: resText.value,
          taskMinutes: minutesText.value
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
      } else {
        await api_index.putmeetingSegment({
          userId: userStore.userId,
          taskId: taskId.value,
          taskSummary: resText.value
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
        minutesText.value = detail.taskMinutes;
        newMinutesText.value = minutesText.value;
        const createTimeStr = detail.createTime;
        isMyInfo.value = detail.userId == userStore.userId;
        if (createTimeStr) {
          const recordDate = new Date(createTimeStr.replace(/-/g, "/"));
          const cutoffDate = /* @__PURE__ */ new Date("2025/12/04 11:00:00");
          if (recordDate < cutoffDate) {
            createTime.value = false;
            currentIndex.value = 0;
            contentTab.value = "opt";
          } else {
            createTime.value = true;
          }
        } else {
          createTime.value = false;
          currentIndex.value = 0;
          contentTab.value = "opt";
        }
        if (newResText.value) {
          stopgetDetail();
        } else {
          startgetDetail();
        }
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
          common_vendor.index.__f__("log", "at pages/list/detail.vue:644", "设置初始倍速失败", e);
        }
      }
      if (innerAudioContext.onLoadedMetadata) {
        innerAudioContext.onLoadedMetadata(() => {
          if (innerAudioContext.duration && !Number.isNaN(innerAudioContext.duration)) {
            audioDuration.value = innerAudioContext.duration;
          }
        });
      }
      innerAudioContext.onCanplay(() => {
        if (innerAudioContext.duration && !Number.isNaN(innerAudioContext.duration)) {
          audioDuration.value = innerAudioContext.duration;
        }
        if (pendingSeekTime.value != null) {
          innerAudioContext.seek(pendingSeekTime.value);
          pendingSeekTime.value = null;
        }
        if (playbackRate.value !== 1) {
          try {
            innerAudioContext.playbackRate = playbackRate.value;
          } catch (e) {
            common_vendor.index.__f__("log", "at pages/list/detail.vue:669", "onCanplay 设置倍速失败", e);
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
      if (detailIntervalId.value)
        return;
      detailIntervalId.value = setInterval(async () => {
        try {
          await getMeetingSegment();
        } catch (e) {
          common_vendor.index.__f__("error", "at pages/list/detail.vue:826", "轮询任务详情失败", e);
        }
      }, 3e3);
    };
    const stopDetailPolling = () => {
      if (detailIntervalId.value) {
        clearInterval(detailIntervalId.value);
        detailIntervalId.value = null;
      }
    };
    const startgetDetail = () => {
      if (detailstartgetDetail.value || !taskId.value)
        return;
      detailstartgetDetail.value = setInterval(async () => {
        try {
          await getDetail(taskId.value);
        } catch (e) {
          common_vendor.index.__f__("error", "at pages/list/detail.vue:844", "轮询任务详情失败", e);
        }
      }, 3e3);
    };
    const stopgetDetail = () => {
      if (detailstartgetDetail.value) {
        clearInterval(detailstartgetDetail.value);
        detailstartgetDetail.value = null;
      }
    };
    common_vendor.watch(taskStatus, (val) => {
      if (val != "2") {
        startDetailPolling();
      } else {
        stopDetailPolling();
      }
    });
    common_vendor.watch(newResText, (val) => {
      if (val) {
        stopgetDetail();
      } else {
        startgetDetail();
      }
    }, { immediate: true });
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
            } catch (e) {
              common_vendor.index.__f__("log", "at pages/list/detail.vue:932", "延迟设置倍速失败", e);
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
              if (!wasPlaying) {
                innerAudioContext.pause();
              }
            } catch (e) {
              common_vendor.index.__f__("log", "at pages/list/detail.vue:952", "音频就绪后设置倍速失败", e);
            }
          }, 200);
        }
        return;
      }
      try {
        innerAudioContext.playbackRate = playbackRate.value;
      } catch (e) {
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
        common_vendor.index.__f__("error", "at pages/list/detail.vue:1010", "获取设备信息失败:", error);
      }
    });
    common_vendor.onShareAppMessage(() => {
      const title = taskName.value ? taskName.value.slice(0, -4) + " - 会议纪要" : "会议纪要详情";
      const id = taskId.value || "";
      return {
        title,
        path: `/pages/list/detail?taskId=${id}`,
        imageUrl: "/static/image/detail.jpg"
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
        d: common_vendor.t(taskName.value.slice(0, -4)),
        e: common_vendor.p({
          name: "share",
          size: "20",
          color: "#606266"
        }),
        f: common_vendor.p({
          type: "more-filled",
          size: "20"
        }),
        g: common_vendor.o(($event) => showMore.value = true),
        h: common_vendor.o(toggleAudioPlay),
        i: common_vendor.p({
          name: isAudioPlaying.value ? "pause-circle-fill" : "play-circle-fill",
          color: "#007aff",
          size: "32",
          bold: true
        }),
        j: common_vendor.t(formatAudioTime(audioCurrentTime.value)),
        k: audioProgress.value,
        l: common_vendor.o(onAudioSeek),
        m: common_vendor.t(formatAudioTime(audioDuration.value)),
        n: common_vendor.o(($event) => showAudioSettings.value = true),
        o: common_vendor.p({
          name: "setting",
          color: "#606266",
          size: "20"
        }),
        p: isMyInfo.value && isEditContent.value
      }, isMyInfo.value && isEditContent.value ? {
        q: common_vendor.o(saveContent),
        r: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: ""
        })
      } : {}, {
        s: isMyInfo.value && contentTab.value !== "raw"
      }, isMyInfo.value && contentTab.value !== "raw" ? {
        t: common_vendor.t(isEditContent.value ? "返回" : "编辑"),
        v: common_vendor.o(showIsEdit),
        w: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: ""
        })
      } : {}, {
        x: !isEditContent.value
      }, !isEditContent.value ? {
        y: common_vendor.o(gotoMind),
        z: common_vendor.p({
          disabled: taskStatus.value != "2",
          type: "primary",
          size: "small",
          text: "思维导图"
        })
      } : {}, {
        A: common_vendor.o(click),
        B: common_vendor.p({
          current: currentIndex.value,
          list: tabList.value,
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
        C: isEditContent.value
      }, isEditContent.value ? {
        D: common_vendor.o(($event) => resText.value = $event),
        E: common_vendor.p({
          placeholder: "展示结果",
          border: "bottom",
          height: textHeight.value,
          maxlength: -1,
          modelValue: resText.value
        })
      } : {
        F: common_vendor.p({
          markdown: newResText.value || ""
        })
      }, {
        G: taskStatus.value == "2",
        H: taskStatus.value != "2",
        I: contentTab.value === "opt",
        J: contentTab.value === "raw" && createTime.value
      }, contentTab.value === "raw" && createTime.value ? common_vendor.e({
        K: !isEditContent.value
      }, !isEditContent.value ? {
        L: common_vendor.f(meetingSegment.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(formatSegmentDisplayTime(item.segmentStartTime)),
            b: common_vendor.t(formatSegmentDisplayTime(item.segmentEndTime)),
            c: common_vendor.t(item.translatedText ? item.translatedText : item.segmentText),
            d: item.segmentStatus == "COMPLETED",
            e: item.segmentStatus != "COMPLETED",
            f: item.segmentId,
            g: item.segmentId === activeSegmentId.value ? 1 : "",
            h: "seg-" + item.segmentId,
            i: common_vendor.o(($event) => seekToSegment(item), item.segmentId)
          };
        })
      } : {
        M: common_vendor.f(meetingSegment.value, (item, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(formatSegmentDisplayTime(item.segmentStartTime)),
            b: common_vendor.t(formatSegmentDisplayTime(item.segmentEndTime)),
            c: item.translatedText
          }, item.translatedText ? {
            d: "5f838181-11-" + i0,
            e: common_vendor.o(($event) => item.translatedText = $event),
            f: common_vendor.p({
              placeholder: "展示结果",
              border: "bottom",
              maxlength: -1,
              autoHeight: true,
              modelValue: item.translatedText
            })
          } : {
            g: "5f838181-12-" + i0,
            h: common_vendor.o(($event) => item.segmentText = $event),
            i: common_vendor.p({
              placeholder: "展示结果",
              border: "bottom",
              maxlength: -1,
              autoHeight: true,
              modelValue: item.segmentText
            })
          }, {
            j: item.segmentStatus == "COMPLETED"
          });
        })
      }) : {}, {
        N: isEditContent.value
      }, isEditContent.value ? {
        O: common_vendor.o(($event) => minutesText.value = $event),
        P: common_vendor.p({
          placeholder: "展示结果",
          border: "bottom",
          height: textHeight.value,
          maxlength: -1,
          modelValue: minutesText.value
        })
      } : {
        Q: common_vendor.p({
          markdown: newMinutesText.value || ""
        })
      }, {
        R: taskStatus.value == "2",
        S: taskStatus.value != "2",
        T: contentTab.value === "nmt",
        U: contentScrollHeight.value + "px",
        V: common_vendor.p({
          ["task-id"]: taskId.value
        }),
        W: navBarHeight.value + "px",
        X: showAudioSettings.value
      }, showAudioSettings.value ? {
        Y: common_vendor.o(($event) => showAudioSettings.value = false),
        Z: common_vendor.p({
          name: "close",
          size: "20",
          color: "#303133"
        }),
        aa: common_vendor.p({
          name: "arrow-left",
          size: "16",
          color: "#007aff"
        }),
        ab: common_vendor.o(seekBackward),
        ac: common_vendor.p({
          name: "arrow-right",
          size: "16",
          color: "#007aff"
        }),
        ad: common_vendor.o(seekForward),
        ae: playbackRate.value === 0.8 ? 1 : "",
        af: common_vendor.o(($event) => setPlaybackRate(0.8)),
        ag: playbackRate.value === 1 ? 1 : "",
        ah: common_vendor.o(($event) => setPlaybackRate(1)),
        ai: playbackRate.value === 1.25 ? 1 : "",
        aj: common_vendor.o(($event) => setPlaybackRate(1.25)),
        ak: playbackRate.value === 1.5 ? 1 : "",
        al: common_vendor.o(($event) => setPlaybackRate(1.5)),
        am: playbackRate.value === 2 ? 1 : "",
        an: common_vendor.o(($event) => setPlaybackRate(2)),
        ao: common_vendor.o(($event) => showAudioSettings.value = false),
        ap: common_vendor.o(() => {
        }),
        aq: common_vendor.o(($event) => showAudioSettings.value = false)
      } : {}, {
        ar: showMore.value
      }, showMore.value ? {
        as: common_vendor.o(($event) => showMore.value = false),
        at: common_vendor.p({
          name: "close",
          size: "20",
          color: "#303133"
        }),
        av: common_vendor.o(goToAttachments),
        aw: common_vendor.p({
          disabled: !taskId.value,
          size: "small",
          type: "primary",
          text: "附件"
        }),
        ax: common_vendor.o(($event) => showMore.value = false),
        ay: common_vendor.o(() => {
        }),
        az: common_vendor.o(($event) => showMore.value = false)
      } : {});
    };
  }
};
_sfc_main.__runtimeHooks = 6;
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/list/detail.js.map
