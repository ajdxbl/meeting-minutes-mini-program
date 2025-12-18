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
  const _easycom_uni_swipe_action_item2 = common_vendor.resolveComponent("uni-swipe-action-item");
  const _easycom_uni_swipe_action2 = common_vendor.resolveComponent("uni-swipe-action");
  const _easycom_uni_fab2 = common_vendor.resolveComponent("uni-fab");
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  const _easycom_uni_popup_dialog2 = common_vendor.resolveComponent("uni-popup-dialog");
  const _easycom_up_toast2 = common_vendor.resolveComponent("up-toast");
  (_easycom_uni_search_bar2 + _easycom_uni_swipe_action_item2 + _easycom_uni_swipe_action2 + _easycom_uni_fab2 + _easycom_uni_popup2 + _easycom_uni_popup_dialog2 + _easycom_up_toast2)();
}
const _easycom_uni_search_bar = () => "../../uni_modules/uni-search-bar/components/uni-search-bar/uni-search-bar.js";
const _easycom_uni_swipe_action_item = () => "../../uni_modules/uni-swipe-action/components/uni-swipe-action-item/uni-swipe-action-item.js";
const _easycom_uni_swipe_action = () => "../../uni_modules/uni-swipe-action/components/uni-swipe-action/uni-swipe-action.js";
const _easycom_uni_fab = () => "../../uni_modules/uni-fab/components/uni-fab/uni-fab.js";
const _easycom_uni_popup = () => "../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
const _easycom_uni_popup_dialog = () => "../../uni_modules/uni-popup/components/uni-popup-dialog/uni-popup-dialog.js";
const _easycom_up_toast = () => "../../uni_modules/uview-plus/components/u-toast/u-toast.js";
if (!Math) {
  (_easycom_uni_search_bar + _easycom_uni_swipe_action_item + _easycom_uni_swipe_action + _easycom_uni_fab + _easycom_uni_popup + _easycom_uni_popup_dialog + _easycom_up_toast)();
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
    const showDetail = (val) => {
      common_vendor.index.navigateTo({
        url: `/pages/list/detail?taskId=${val.taskId}&taskName=${val.taskName}&taskMindMap=${val.taskMindMap}&taskMindXxcMap=${val.taskMindXxcMap}`
      });
    };
    const getList = async (isRefresh) => {
      var _a;
      queryParams.userId = utils_team.getCurrentTeamId() ? "" : userStore.userId, queryParams.teamId = utils_team.getCurrentTeamId() || "";
      try {
        if (isRefresh) {
          const refreshParams = {
            ...queryParams,
            pageNum: 1
          };
          const res = await api_index.listAiTask(refreshParams);
          const newData = res.data.rows;
          aiTaskList.value = aiTaskList.value.map((item) => {
            if (item.taskStatus == 0 || item.taskStatus == 1) {
              const updatedItem = newData.find((newItem) => newItem.taskId == item.taskId);
              updatedItem ? common_vendor.index.$emit("refreshHomeList", true) : "";
              return updatedItem ? updatedItem : item;
            }
            return item;
          });
        } else {
          const res = await api_index.listAiTask(queryParams);
          const newData = res.data.rows;
          if (queryParams.pageNum === 1) {
            aiTaskList.value = newData;
          } else {
            aiTaskList.value = [...aiTaskList.value, ...newData];
          }
          if (((_a = aiTaskList.value) == null ? void 0 : _a.length) >= res.data.total || (newData == null ? void 0 : newData.length) < queryParams.pageSize) {
            noMore.value = true;
          }
          if ((newData == null ? void 0 : newData.length) > 0) {
            queryParams.pageNum++;
          }
        }
        aiNewTaskList.value = utils_list.getNewDateArr(aiTaskList.value);
      } catch (error) {
        console.error("加载失败:", error);
      } finally {
      }
    };
    const onScrollToLower = () => {
      if (!noMore.value)
        getList(false);
    };
    const search = async (e) => {
      queryParams.keyword = e.value;
      await reGetList();
    };
    const clearSearch = async () => {
      delete queryParams.taskName;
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
          icon: "fail",
          icon: "none"
        });
        alertDelDialog.value.close();
      }
    };
    const delClose = () => {
      changeId.value = null;
      alertDelDialog.value.close();
    };
    const reGetList = () => {
      aiTaskList.value = [];
      queryParams.pageNum = 1;
      noMore.value = false;
      getList(false);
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
        console.error("获取设备信息失败:", error);
      }
      if (recordStore.isRecording && !recordStore.isPaused)
        ;
      else if (recordStore.isPaused)
        ;
      queryParams.pageNum = 1;
      noMore.value = false;
      if (utils_auth.getToken() && !isLoadFirst.value) {
        await reGetList();
      }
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
    const cancelConfirm = async () => {
      const res = await api_index.cancelAiTask(changeId.value);
      if (res.data.code == 200) {
        common_vendor.index.showToast({
          title: res.data.msg,
          icon: "none"
        });
        await getList();
        common_vendor.index.$emit("refreshList", true);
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
    const cancelClose = () => {
      cancelTask.value.close();
    };
    common_vendor.watch(aiTaskList, (newList) => {
      if (!isListPageActive.value)
        return;
      if (newList == null ? void 0 : newList.some((item) => item.taskStatus == "0" || item.taskStatus == "1")) {
        startPolling();
      } else {
        stopPolling();
      }
    }, {
      deep: true
    });
    common_vendor.onShow(async () => {
      var _a;
      isListPageActive.value = true;
      common_vendor.index.$emit("stopHomeWatch");
      common_vendor.index.$off("refreshList");
      if (utils_auth.getToken()) {
        await reGetList();
      }
      common_vendor.index.$on("refreshList", (e) => {
        if (e) {
          reGetList();
        }
      });
      if (common_vendor.index.getStorageSync("needRefreshList")) {
        reGetList();
        isLoadFirst.value = true;
        common_vendor.index.removeStorageSync("needRefreshList");
      }
      if ((_a = aiTaskList.value) == null ? void 0 : _a.some((item) => item.taskStatus == "0" || item.taskStatus == "1")) {
        startPolling();
      }
    });
    common_vendor.onHide(() => {
      isListPageActive.value = false;
      clearInterval(intervalId.value);
      intervalId.value = null;
    });
    common_vendor.onUnmounted(() => {
      isListPageActive.value = false;
      isLoadFirst.value = false;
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
                b: item.taskStatus == 0
              }, item.taskStatus == 0 ? {} : {}, {
                c: item.taskStatus == 1
              }, item.taskStatus == 1 ? {
                d: common_vendor.o(($event) => cancelLoad(item.taskId), item.taskId)
              } : {}, {
                e: item.taskStatus == 3
              }, item.taskStatus == 3 ? {} : {}, {
                f: item.taskStatus == 4
              }, item.taskStatus == 4 ? {} : {}, {
                g: common_vendor.t(item.taskContent),
                h: common_vendor.o(($event) => showDetail(item), item.taskId),
                i: item.taskId,
                j: common_vendor.o(($event) => bindClick($event, item), item.taskId),
                k: "45bacf5c-2-" + i0 + "-" + i1 + "," + ("45bacf5c-1-" + i0),
                l: common_vendor.p({
                  ["right-options"]: item.taskStatus == 2 || item.taskStatus == 3 || item.taskStatus == 4 ? rightOptions : []
                })
              });
            }),
            d: "45bacf5c-1-" + i0,
            e: key
          };
        }),
        h: aiTaskList.value.length != 0
      }, aiTaskList.value.length != 0 ? common_vendor.e({
        i: noMore.value
      }, noMore.value ? {} : loading.value ? {} : {}, {
        j: loading.value
      }) : {
        k: common_assets._imports_0
      }, {
        l: common_vendor.o(onScrollToLower),
        m: scrollViewHeight.value + "px",
        n: `calc(${navBarHeight.value + tabTowHeight.value - 28}px)`,
        o: common_vendor.sr("fab", "45bacf5c-3"),
        p: common_vendor.o(fabClick),
        q: common_vendor.p({
          pattern,
          horizontal: "right"
        }),
        r: newRecName.value,
        s: common_vendor.o(($event) => newRecName.value = $event.detail.value),
        t: common_vendor.o(dialogInputClose),
        v: common_vendor.o(dialogInputConfirm),
        w: common_vendor.sr(inputDialog, "45bacf5c-4", {
          "k": "inputDialog"
        }),
        x: common_vendor.p({
          type: "dialog"
        }),
        y: common_vendor.o(delConfirm),
        z: common_vendor.o(delClose),
        A: common_vendor.p({
          type: "info",
          cancelText: "否",
          confirmText: "是",
          title: "删除",
          content: "是否删除当前数据?"
        }),
        B: common_vendor.sr(alertDelDialog, "45bacf5c-5", {
          "k": "alertDelDialog"
        }),
        C: common_vendor.p({
          type: "dialog"
        }),
        D: common_vendor.sr(uToastRef, "45bacf5c-7", {
          "k": "uToastRef"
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
        H: common_vendor.sr(cancelTask, "45bacf5c-8", {
          "k": "cancelTask"
        }),
        I: common_vendor.p({
          type: "dialog"
        }),
        J: common_vendor.gei(_ctx, "")
      });
    };
  }
};
_sfc_main.__runtimeHooks = 1;
wx.createPage(_sfc_main);
