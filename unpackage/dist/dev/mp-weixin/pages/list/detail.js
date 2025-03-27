"use strict";
const common_vendor = require("../../common/vendor.js");
const store_index = require("../../store/index.js");
require("../../api/request.js");
if (!Array) {
  const _easycom_up_icon2 = common_vendor.resolveComponent("up-icon");
  const _easycom_up_tabs2 = common_vendor.resolveComponent("up-tabs");
  const _easycom_up_textarea2 = common_vendor.resolveComponent("up-textarea");
  (_easycom_up_icon2 + _easycom_up_tabs2 + _easycom_up_textarea2)();
}
const _easycom_up_icon = () => "../../uni_modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_up_tabs = () => "../../uni_modules/uview-plus/components/u-tabs/u-tabs.js";
const _easycom_up_textarea = () => "../../uni_modules/uview-plus/components/u-textarea/u-textarea.js";
if (!Math) {
  (_easycom_up_icon + _easycom_up_tabs + _easycom_up_textarea)();
}
const _sfc_main = {
  __name: "detail",
  setup(__props) {
    const navBarHeight = common_vendor.ref(0);
    store_index.useAuthStore();
    const taskId = common_vendor.ref("");
    const taskName = common_vendor.ref("");
    const resText = common_vendor.ref("仅嗯嗯两个简单表述，信息过少，没有具体会议相关内容。请你提供实际的会议录音转文字内容、会议主题等相关信息，以便我提炼关键信息、形成会议纪要。 asdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdf");
    const list1 = common_vendor.reactive([
      { name: "结果" },
      { name: "思维导图" }
    ]);
    const showResult = common_vendor.ref(false);
    common_vendor.ref(null);
    const textareaHeight = common_vendor.ref(0);
    const tabsHeight = common_vendor.ref(0);
    const webViewUrl = common_vendor.ref("/static/mindmap/mindmap.html");
    const mindData = common_vendor.ref();
    const showMindMap = common_vendor.ref(true);
    common_vendor.ref(null);
    common_vendor.onLoad((options) => {
      if (options.taskId) {
        taskId.value = options.taskId;
        taskName.value = options.taskName;
        loadTaskDetail(taskId.value);
      }
      common_vendor.index.__f__("log", "at pages/list/detail.vue:101", 11111111111);
      webViewUrl.value = "/static/mindmap/mindmap.html";
    });
    const goBack = () => {
      common_vendor.index.navigateTo({
        url: "/pages/list/index"
      });
      closeMindBox();
    };
    const loadTaskDetail = async (id) => {
      common_vendor.index.__f__("log", "at pages/list/detail.vue:115", "开始加载任务详情，ID:", id);
    };
    const click = (item) => {
      common_vendor.index.__f__("log", "at pages/list/detail.vue:122", 3333333333);
      if (item.index === 0) {
        showResult.value = true;
      } else {
        showResult.value = false;
      }
    };
    const closeMindBox = () => {
      showMindMap.value = false;
      mindData.value = null;
    };
    common_vendor.onReady(() => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      common_vendor.index.createSelectorQuery().select(".up-tabs_detail").boundingClientRect((rect) => {
        tabsHeight.value = rect.height;
        textareaHeight.value = systemInfo.windowHeight - navBarHeight.value * 2 - tabsHeight.value - 20;
      }).exec();
      common_vendor.index.onWindowResize(() => {
        const newSystemInfo = common_vendor.index.getSystemInfoSync();
        textareaHeight.value = newSystemInfo.windowHeight - navBarHeight.value * 2 - tabsHeight.value - 20;
      });
    });
    common_vendor.onMounted(async () => {
      try {
        const res = await common_vendor.index.getSystemInfo();
        const statusBarHeight = res.statusBarHeight;
        const defaultNavBarHeight = res.platform === "ios" ? 44 : 48;
        navBarHeight.value = statusBarHeight + defaultNavBarHeight;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/list/detail.vue:197", "获取设备信息失败:", error);
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(goBack),
        b: common_vendor.p({
          size: "20",
          bold: true,
          name: "close"
        }),
        c: common_vendor.t(taskName.value),
        d: navBarHeight.value + "px",
        e: common_vendor.o(click),
        f: common_vendor.p({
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
        g: showResult.value
      }, showResult.value ? {
        h: common_vendor.o(($event) => resText.value = $event),
        i: common_vendor.p({
          disabled: true,
          placeholder: "展示结果",
          border: "bottom",
          height: textareaHeight.value,
          maxlength: -1,
          modelValue: resText.value
        })
      } : {
        j: webViewUrl.value
      }, {
        k: common_vendor.gei(_ctx, "")
      });
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/list/detail.js.map
