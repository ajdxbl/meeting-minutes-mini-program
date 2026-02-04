"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const store_index = require("../../store/index.js");
const api_index = require("../../api/index.js");
const store_useRecordingStore = require("../../store/useRecordingStore.js");
require("../../utils/globalRecorder.js");
const utils_list = require("../../utils/list.js");
const utils_format = require("../../utils/format.js");
const utils_auth = require("../../utils/auth.js");
const utils_team = require("../../utils/team.js");
if (!Array) {
  const _easycom_uni_search_bar2 = common_vendor.resolveComponent("uni-search-bar");
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _easycom_uni_swipe_action_item2 = common_vendor.resolveComponent("uni-swipe-action-item");
  const _easycom_uni_swipe_action2 = common_vendor.resolveComponent("uni-swipe-action");
  const _easycom_uni_fab2 = common_vendor.resolveComponent("uni-fab");
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  const _easycom_uni_popup_dialog2 = common_vendor.resolveComponent("uni-popup-dialog");
  const _easycom_up_toast2 = common_vendor.resolveComponent("up-toast");
  (_easycom_uni_search_bar2 + _easycom_uni_icons2 + _easycom_uni_swipe_action_item2 + _easycom_uni_swipe_action2 + _easycom_uni_fab2 + _easycom_uni_popup2 + _easycom_uni_popup_dialog2 + _easycom_up_toast2)();
}
const _easycom_uni_search_bar = () => "../../uni_modules/uni-search-bar/components/uni-search-bar/uni-search-bar.js";
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _easycom_uni_swipe_action_item = () => "../../uni_modules/uni-swipe-action/components/uni-swipe-action-item/uni-swipe-action-item.js";
const _easycom_uni_swipe_action = () => "../../uni_modules/uni-swipe-action/components/uni-swipe-action/uni-swipe-action.js";
const _easycom_uni_fab = () => "../../uni_modules/uni-fab/components/uni-fab/uni-fab.js";
const _easycom_uni_popup = () => "../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
const _easycom_uni_popup_dialog = () => "../../uni_modules/uni-popup/components/uni-popup-dialog/uni-popup-dialog.js";
const _easycom_up_toast = () => "../../uni_modules/uview-plus/components/u-toast/u-toast.js";
if (!Math) {
  (_easycom_uni_search_bar + _easycom_uni_icons + _easycom_uni_swipe_action_item + _easycom_uni_swipe_action + _easycom_uni_fab + _easycom_uni_popup + _easycom_uni_popup_dialog + _easycom_up_toast)();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const navBarHeight = common_vendor.ref(0);
    const userStore = store_index.useAuthStore();
    const aiTaskList = common_vendor.ref([]);
    const aiNewTaskList = common_vendor.ref([]);
    common_vendor.ref(userStore.userId);
    const isListPageActive = common_vendor.ref(false);
    const recordStore = store_useRecordingStore.useRecordingStore();
    const scrollViewHeight = common_vendor.ref(0);
    const tabTowHeight = common_vendor.ref(0);
    const queryParams = common_vendor.reactive({
      pageNum: 1,
      pageSize: 10,
      userId: utils_team.getCurrentTeamId() ? "" : userStore.userId,
      teamId: utils_team.getCurrentTeamId() || "",
      orderByColumn: "create_time",
      isAsc: "desc"
    });
    common_vendor.ref();
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const pageRequestId = common_vendor.ref(0);
    const refreshRequestId = common_vendor.ref(0);
    const pattern = common_vendor.reactive({
      icon: "mic-filled"
    });
    const searchValue = common_vendor.ref("");
    const rightOptions = common_vendor.reactive([{
      text: "重命名",
      style: {
        backgroundColor: "#007aff",
        color: "#fff",
        height: "100%"
        // 与 main-box 的高度一致
      }
    }, {
      text: "删除",
      style: {
        backgroundColor: "#dd524d",
        color: "#fff",
        height: "100%"
        // 与 main-box 的高度一致
      }
    }]);
    const inputDialog = common_vendor.ref(null);
    const newRecName = common_vendor.ref("");
    const suffixName = common_vendor.ref("");
    const alertDelDialog = common_vendor.ref(null);
    const changeId = common_vendor.ref(null);
    const uToastRef = common_vendor.ref(null);
    const intervalId = common_vendor.ref(null);
    const isLoadFirst = common_vendor.ref(false);
    const cancelTask = common_vendor.ref(null);
    const shareTask = common_vendor.ref(null);
    let refreshListTimer = null;
    const showDetail = (val) => {
      if (isOssInvalid(val)) {
        common_vendor.index.showToast({ title: "文件上传异常中断，请重新上传", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({
        url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
      });
    };
    const prepareShare = (item) => {
      shareTask.value = item || null;
    };
    const getDayLabel = (dateStr) => {
      if (!dateStr)
        return "";
      const d = new Date(dateStr.replace(/-/g, "/"));
      if (Number.isNaN(d.getTime()))
        return "";
      const now = /* @__PURE__ */ new Date();
      const ymd = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      const today = ymd(now);
      const target = ymd(d);
      if (target === today)
        return "今天";
      const y = new Date(now);
      y.setDate(now.getDate() - 1);
      if (target === ymd(y))
        return "昨天";
      return target;
    };
    const pickFirst = (obj, keys) => {
      for (const k of keys) {
        const v = obj && obj[k];
        if (v !== void 0 && v !== null && v !== "")
          return v;
      }
      return "";
    };
    const formatHm = (val) => {
      if (!val)
        return "";
      const str = String(val);
      const t = str.includes(" ") ? str.split(" ")[1] : str;
      return t.length >= 5 ? t.slice(0, 5) : t;
    };
    const formatMeetingTime = (item) => {
      if (!item)
        return "";
      const label = getDayLabel(item.createTime);
      const direct = pickFirst(item, ["meetingTime", "taskTime", "timeRange"]);
      if (direct)
        return `${label} ${direct}`.trim();
      const start = pickFirst(item, ["meetingStartTime", "startTime", "taskStartTime", "beginTime"]);
      const end = pickFirst(item, ["meetingEndTime", "endTime", "taskEndTime", "finishTime"]);
      if (start && end)
        return `${label} ${formatHm(start)}-${formatHm(end)}`.trim();
      const ct = item.createTime ? formatHm(item.createTime) : "";
      return `${label} ${ct}`.trim();
    };
    const formatAttendee = (item) => {
      const raw = pickFirst(item, ["teamUserCount"]);
      if (raw === "" || raw === void 0 || raw === null)
        return "";
      const n = Number(raw);
      if (!Number.isFinite(n))
        return "";
      return `${n}人参会`;
    };
    const getList = async (isRefresh) => {
      var _a;
      queryParams.userId = utils_team.getCurrentTeamId() ? "" : userStore.userId, queryParams.teamId = utils_team.getCurrentTeamId() || "";
      try {
        if (!isRefresh) {
          if (loading.value || noMore.value)
            return;
          loading.value = true;
        }
        const localPageNum = isRefresh ? 1 : queryParams.pageNum;
        const reqId = isRefresh ? ++refreshRequestId.value : ++pageRequestId.value;
        const reqParams = {
          ...queryParams,
          pageNum: localPageNum
        };
        if (isRefresh) {
          const res = await api_index.listAiTask(reqParams);
          if (reqId !== refreshRequestId.value)
            return;
          const newData = res.data.rows;
          let updatedAny = false;
          aiTaskList.value = aiTaskList.value.map((item) => {
            if (item.taskStatus == 0 || item.taskStatus == 1) {
              const updatedItem = newData.find((newItem) => newItem.taskId == item.taskId);
              if (updatedItem)
                updatedAny = true;
              return updatedItem ? updatedItem : item;
            }
            return item;
          });
          if (updatedAny) {
            common_vendor.index.$emit("refreshHomeList", true);
          }
        } else {
          const res = await api_index.listAiTask(reqParams);
          if (reqId !== pageRequestId.value)
            return;
          const newData = res.data.rows;
          if (localPageNum === 1) {
            aiTaskList.value = newData;
          } else {
            const indexById = new Map(aiTaskList.value.map((it, idx) => [it.taskId, idx]));
            const merged = [...aiTaskList.value];
            for (const it of newData) {
              const existingIdx = indexById.get(it.taskId);
              if (existingIdx !== void 0) {
                merged[existingIdx] = it;
              } else {
                merged.push(it);
                indexById.set(it.taskId, merged.length - 1);
              }
            }
            aiTaskList.value = merged;
          }
          if (((_a = aiTaskList.value) == null ? void 0 : _a.length) >= res.data.total || (newData == null ? void 0 : newData.length) < queryParams.pageSize) {
            noMore.value = true;
          }
          if ((newData == null ? void 0 : newData.length) > 0) {
            queryParams.pageNum = localPageNum + 1;
          }
        }
        aiNewTaskList.value = utils_list.getNewDateArr(aiTaskList.value);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/list/index.vue:400", "加载失败:", error);
      } finally {
        if (!isRefresh) {
          loading.value = false;
        }
      }
    };
    const onScrollToLower = () => {
      if (!noMore.value && !loading.value)
        getList(false);
    };
    const search = async (e) => {
      queryParams.keyword = e.value;
      await reGetList();
    };
    const clearSearch = async () => {
      delete queryParams.keyword;
      searchValue.value = "";
      await reGetList();
    };
    const bindClick = async (e, item) => {
      changeId.value = item.taskId;
      if (e.index == 0) {
        if (item.taskName.includes(".")) {
          let parts = item.taskName.split(".");
          newRecName.value = parts[0];
          suffixName.value = parts[1];
        } else {
          newRecName.value = item.taskName;
          suffixName.value = "";
        }
        await common_vendor.nextTick$1();
        inputDialog.value.open();
      } else {
        alertDelDialog.value.open();
      }
    };
    const dialogInputClose = () => {
      changeId.value = null;
      newRecName.value = "请输入名称";
      suffixName.value = "";
      inputDialog.value.close();
    };
    const dialogInputConfirm = async () => {
      const {
        data
      } = await api_index.updateAiTask({
        userId: userStore.userId,
        taskId: changeId.value,
        taskName: newRecName.value + "." + suffixName.value
      });
      if (data.code == 200) {
        common_vendor.index.showToast({
          title: "修改成功",
          icon: "none"
        });
        aiTaskList.value = aiTaskList.value.map((item) => {
          if (item.taskId === changeId.value) {
            return {
              ...item,
              taskName: newRecName.value + "." + suffixName.value
            };
          }
          return item;
        });
        aiNewTaskList.value = utils_list.getNewDateArr(aiTaskList.value);
        common_vendor.index.$emit("refreshHomeList", true);
        await dialogInputClose();
      } else {
        common_vendor.index.showToast({
          title: "修改失败,请重试",
          icon: "fail",
          icon: "none"
        });
        inputDialog.value.close();
      }
    };
    const delConfirm = async () => {
      const {
        data
      } = await api_index.delAiTask(changeId.value);
      if (data.code == 200) {
        common_vendor.index.showToast({
          title: "删除成功",
          icon: "none"
        });
        aiTaskList.value = aiTaskList.value.filter((item) => item.taskId !== changeId.value);
        aiNewTaskList.value = utils_list.getNewDateArr(aiTaskList.value);
        common_vendor.index.$emit("refreshHomeList", true);
        await delClose();
      } else {
        common_vendor.index.showToast({
          title: "删除失败,请重试",
          icon: "none"
        });
        alertDelDialog.value.close();
      }
    };
    const delClose = () => {
      changeId.value = null;
      alertDelDialog.value.close();
    };
    const reGetList = async () => {
      if (loading.value)
        return;
      pageRequestId.value++;
      aiTaskList.value = [];
      queryParams.pageNum = 1;
      noMore.value = false;
      return getList(false);
    };
    common_vendor.onMounted(async () => {
      isListPageActive.value = true;
      common_vendor.index.$emit("stopHomeWatch");
      try {
        const res = await common_vendor.index.getSystemInfo();
        const statusBarHeight = res.statusBarHeight;
        const defaultNavBarHeight = res.platform === "ios" ? 44 : 48;
        navBarHeight.value = statusBarHeight + defaultNavBarHeight;
        scrollViewHeight.value = res.windowHeight - navBarHeight.value - tabTowHeight.value;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/list/index.vue:538", "获取设备信息失败:", error);
      }
      queryParams.pageNum = 1;
      noMore.value = false;
      if (recordStore.isRecording) {
        common_vendor.index.showToast({
          title: "录音继续中，可点击右下角浮层回到录音页",
          icon: "none"
        });
      }
    });
    const fabClick = () => {
      if (!utils_auth.getToken()) {
        uToastRef.value.show({
          type: "default",
          message: "请先登录",
          title: "请先登录"
        });
        common_vendor.index.navigateTo({
          url: "/pages/login"
        });
        return;
      }
      common_vendor.index.navigateTo({
        url: "/subPackages/record/index?type=list"
      });
    };
    const startPolling = () => {
      if (!intervalId.value && isListPageActive.value) {
        intervalId.value = setInterval(() => {
          getList(true);
        }, 3e3);
      }
    };
    const stopPolling = () => {
      clearInterval(intervalId.value);
      intervalId.value = null;
    };
    const cancelLoad = (taskId) => {
      changeId.value = taskId;
      cancelTask.value.open();
    };
    const cancelClose = () => {
      cancelTask.value.close();
    };
    common_vendor.watch(aiTaskList, (newList) => {
      if (!isListPageActive.value)
        return;
      if ((newList == null ? void 0 : newList.some((item) => item.taskStatus == "0" || item.taskStatus == "1")) && !(newList == null ? void 0 : newList.some((item) => isOssInvalid(item)))) {
        startPolling();
      } else {
        stopPolling();
      }
    }, {
      deep: true
    });
    const cancelConfirm = async () => {
      const res = await api_index.cancelAiTask(changeId.value);
      if (res.data.code == 200) {
        common_vendor.index.showToast({
          title: res.data.msg,
          icon: "none"
        });
        await reGetList();
        common_vendor.index.$emit("refreshHomeList", true);
        await cancelClose();
      } else {
        common_vendor.index.showToast({
          title: res.data.msg,
          icon: "fail",
          icon: "none"
        });
        cancelClose();
      }
    };
    common_vendor.onShow(async () => {
      var _a, _b;
      isListPageActive.value = true;
      common_vendor.index.$emit("stopHomeWatch");
      common_vendor.index.$off("refreshList");
      common_vendor.index.$on("refreshList", (e) => {
        var _a2;
        if (e) {
          if ((_a2 = aiTaskList.value) == null ? void 0 : _a2.some((item) => isOssInvalid(item)))
            return;
          if (refreshListTimer)
            return;
          refreshListTimer = setTimeout(async () => {
            refreshListTimer = null;
            await reGetList();
          }, 200);
        }
      });
      let shouldRefresh = false;
      if (utils_auth.getToken()) {
        shouldRefresh = true;
      }
      if (common_vendor.index.getStorageSync("needRefreshList")) {
        shouldRefresh = true;
        isLoadFirst.value = true;
        common_vendor.index.removeStorageSync("needRefreshList");
      }
      if (shouldRefresh) {
        await reGetList();
      }
      if (((_a = aiTaskList.value) == null ? void 0 : _a.some((item) => item.taskStatus == "0" || item.taskStatus == "1")) && !((_b = aiTaskList.value) == null ? void 0 : _b.some((item) => isOssInvalid(item)))) {
        startPolling();
      }
    });
    common_vendor.onHide(() => {
      isListPageActive.value = false;
      if (refreshListTimer) {
        clearTimeout(refreshListTimer);
        refreshListTimer = null;
      }
      clearInterval(intervalId.value);
      intervalId.value = null;
    });
    common_vendor.onUnmounted(() => {
      isListPageActive.value = false;
      isLoadFirst.value = false;
      if (refreshListTimer) {
        clearTimeout(refreshListTimer);
        refreshListTimer = null;
      }
      if (intervalId.value) {
        clearInterval(intervalId.value);
        intervalId.value = null;
      }
    });
    common_vendor.index.$on("stopListWatch", () => {
      isListPageActive.value = false;
      clearInterval(intervalId.value);
      intervalId.value = null;
    });
    common_vendor.onReady(() => {
      common_vendor.index.getSystemInfoSync();
      common_vendor.nextTick$1(() => {
        common_vendor.index.createSelectorQuery().select(".up-tabs-container").boundingClientRect((rect) => {
          tabTowHeight.value = rect.height;
        }).exec();
      });
    });
    common_vendor.onShareAppMessage((res) => {
      const dataset = res && res.target && res.target.dataset ? res.target.dataset : {};
      const id = dataset.taskid || shareTask.value && shareTask.value.taskId || "";
      const name = dataset.taskname || shareTask.value && shareTask.value.taskName || "";
      if (res && res.from === "button" && id) {
        const title = name ? name.slice(0, -4) + " - 会议纪要" : "会议纪要详情";
        return {
          title,
          path: `/pages/list/detail?taskId=${id}`,
          imageUrl: "/static/image/detail.jpg"
        };
      }
      return {
        title: "智能会议纪要助手",
        path: "/pages/list/index",
        imageUrl: "/static/image/detail.jpg"
      };
    });
    common_vendor.onShareTimeline(() => {
      const id = shareTask.value && shareTask.value.taskId || "";
      const name = shareTask.value && shareTask.value.taskName || "";
      if (id) {
        const title = name ? name.slice(0, -4) + " - 会议纪要" : "会议纪要详情";
        return {
          title,
          query: `taskId=${id}`,
          imageUrl: "/static/image/detail.jpg"
        };
      }
      return {
        title: "智能会议纪要助手",
        query: "",
        imageUrl: "/static/image/detail.jpg"
      };
    });
    const isOssInvalid = (item) => {
      if (!item)
        return true;
      const ossId = item.ossId;
      const ossUrl = item.ossUrl;
      const ossIdEmpty = ossId === void 0 || ossId === null || ossId === "";
      const ossUrlEmpty = ossUrl === void 0 || ossUrl === null || ossUrl === "";
      return ossIdEmpty || ossUrlEmpty;
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: navBarHeight.value + "px",
        b: common_vendor.o(search),
        c: common_vendor.o(clearSearch),
        d: common_vendor.o(($event) => searchValue.value = $event),
        e: common_vendor.p({
          bgColor: "#fff",
          radius: "15",
          placeholder: "请输入名称",
          clearButton: "auto",
          cancelButton: "none",
          modelValue: searchValue.value
        }),
        f: navBarHeight.value + "px",
        g: common_vendor.f(aiNewTaskList.value, (value, key, i0) => {
          return {
            a: common_vendor.t(common_vendor.unref(utils_format.strFormatMonth)(key)),
            b: common_vendor.t(common_vendor.unref(utils_format.getWeekday)(key)),
            c: common_vendor.f(value, (item, k1, i1) => {
              return common_vendor.e({
                a: common_vendor.t(item.taskName.slice(0, -4)),
                b: isOssInvalid(item)
              }, isOssInvalid(item) ? {} : common_vendor.e({
                c: item.taskStatus == 2
              }, item.taskStatus == 2 ? {} : item.taskStatus == 0 ? {} : item.taskStatus == 1 ? {
                f: common_vendor.o(($event) => cancelLoad(item.taskId), item.taskId)
              } : item.taskStatus == 3 ? {} : item.taskStatus == 4 ? {} : {}, {
                d: item.taskStatus == 0,
                e: item.taskStatus == 1,
                g: item.taskStatus == 3,
                h: item.taskStatus == 4
              }), {
                i: isOssInvalid(item)
              }, isOssInvalid(item) ? {} : {
                j: common_vendor.t(item.taskContent)
              }, {
                k: "42e371ac-3-" + i0 + "-" + i1 + "," + ("42e371ac-2-" + i0 + "-" + i1),
                l: common_vendor.t(formatMeetingTime(item)),
                m: formatAttendee(item)
              }, formatAttendee(item) ? {
                n: "42e371ac-4-" + i0 + "-" + i1 + "," + ("42e371ac-2-" + i0 + "-" + i1),
                o: common_vendor.p({
                  type: "person",
                  size: "14",
                  color: "#909399"
                }),
                p: common_vendor.t(formatAttendee(item))
              } : {}, {
                q: item.taskStatus == 2
              }, item.taskStatus == 2 ? {
                r: "42e371ac-5-" + i0 + "-" + i1 + "," + ("42e371ac-2-" + i0 + "-" + i1),
                s: common_vendor.p({
                  type: "paperplane",
                  size: "18",
                  color: "#909399"
                }),
                t: item.taskId,
                v: item.taskName,
                w: common_vendor.o(($event) => prepareShare(item), item.taskId)
              } : {}, {
                x: common_vendor.o(($event) => showDetail(item), item.taskId),
                y: item.taskId,
                z: common_vendor.o(($event) => bindClick($event, item), item.taskId),
                A: "42e371ac-2-" + i0 + "-" + i1 + "," + ("42e371ac-1-" + i0),
                B: common_vendor.p({
                  ["right-options"]: isOssInvalid(item) || item.taskStatus == 2 || item.taskStatus == 3 || item.taskStatus == 4 ? rightOptions : []
                })
              });
            }),
            d: "42e371ac-1-" + i0,
            e: key
          };
        }),
        h: common_vendor.p({
          type: "clock",
          size: "14",
          color: "#909399"
        }),
        i: aiTaskList.value.length != 0
      }, aiTaskList.value.length != 0 ? common_vendor.e({
        j: noMore.value
      }, noMore.value ? {} : loading.value ? {} : {}, {
        k: loading.value
      }) : {
        l: common_assets._imports_0
      }, {
        m: common_vendor.o(onScrollToLower),
        n: scrollViewHeight.value + "px",
        o: `calc(${navBarHeight.value + tabTowHeight.value - 28}px)`,
        p: common_vendor.sr("fab", "42e371ac-6"),
        q: common_vendor.o(fabClick),
        r: common_vendor.p({
          pattern,
          horizontal: "right"
        }),
        s: newRecName.value,
        t: common_vendor.o(($event) => newRecName.value = $event.detail.value),
        v: common_vendor.o(dialogInputClose),
        w: common_vendor.o(dialogInputConfirm),
        x: common_vendor.sr(inputDialog, "42e371ac-7", {
          "k": "inputDialog"
        }),
        y: common_vendor.p({
          type: "dialog"
        }),
        z: common_vendor.o(delConfirm),
        A: common_vendor.o(delClose),
        B: common_vendor.p({
          type: "info",
          cancelText: "否",
          confirmText: "是",
          title: "删除",
          content: "是否删除当前数据?"
        }),
        C: common_vendor.sr(alertDelDialog, "42e371ac-8", {
          "k": "alertDelDialog"
        }),
        D: common_vendor.p({
          type: "dialog"
        }),
        E: common_vendor.o(cancelConfirm),
        F: common_vendor.o(cancelClose),
        G: common_vendor.p({
          type: "info",
          cancelText: "否",
          confirmText: "是",
          title: "结束任务",
          content: "是否取消当前文件的处理?"
        }),
        H: common_vendor.sr(cancelTask, "42e371ac-10", {
          "k": "cancelTask"
        }),
        I: common_vendor.p({
          type: "dialog"
        }),
        J: common_vendor.sr(uToastRef, "42e371ac-12", {
          "k": "uToastRef"
        }),
        K: common_vendor.gei(_ctx, "")
      });
    };
  }
};
_sfc_main.__runtimeHooks = 7;
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/list/index.js.map
