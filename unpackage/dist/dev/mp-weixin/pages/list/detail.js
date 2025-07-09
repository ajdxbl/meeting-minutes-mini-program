"use strict";
const common_vendor = require("../../common/vendor.js");
const store_index = require("../../store/index.js");
const api_index = require("../../api/index.js");
if (!Array) {
  const _easycom_up_icon2 = common_vendor.resolveComponent("up-icon");
  const _easycom_up_button2 = common_vendor.resolveComponent("up-button");
  const _easycom_up_tabs2 = common_vendor.resolveComponent("up-tabs");
  const _easycom_zero_markdown_view2 = common_vendor.resolveComponent("zero-markdown-view");
  (_easycom_up_icon2 + _easycom_up_button2 + _easycom_up_tabs2 + _easycom_zero_markdown_view2)();
}
const _easycom_up_icon = () => "../../uni_modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_up_button = () => "../../uni_modules/uview-plus/components/u-button/u-button.js";
const _easycom_up_tabs = () => "../../uni_modules/uview-plus/components/u-tabs/u-tabs.js";
const _easycom_zero_markdown_view = () => "../../uni_modules/zero-markdown-view/components/zero-markdown-view/zero-markdown-view.js";
if (!Math) {
  (_easycom_up_icon + _easycom_up_button + _easycom_up_tabs + _easycom_zero_markdown_view)();
}
const _sfc_main = {
  __name: "detail",
  setup(__props) {
    const navBarHeight = common_vendor.ref(0);
    store_index.useAuthStore();
    const taskId = common_vendor.ref("");
    const taskName = common_vendor.ref("");
    const resText = common_vendor.ref(
      "仅嗯嗯两个简单表述，信息过少，没有具体会议相关内容。请你提供实际的会议录音转文字内容、会议主题等相关信息，以便我提炼关键信息、形成会议纪要。 asdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdfdf"
    );
    const list1 = common_vendor.reactive([
      {
        name: "会议总结"
      }
      // { name: '思维导图' },
    ]);
    const currentIndex = common_vendor.ref(0);
    const showResult = common_vendor.ref(0);
    common_vendor.ref(null);
    const textareaHeight = common_vendor.ref(0);
    const tabsHeight = common_vendor.ref(0);
    const mindDataObj = common_vendor.ref();
    const mindData = common_vendor.ref();
    const showMindMap = common_vendor.ref(true);
    common_vendor.onLoad((options) => {
      currentIndex.value = 0;
      showResult.value = 0;
      if (options.taskId) {
        taskId.value = options.taskId;
        taskName.value = options.taskName;
        mindData.value = JSON.parse(options.taskMindMap);
        mindDataObj.value = JSON.parse(options.taskMindXxcMap);
        loadTaskDetail(taskId.value);
      }
    });
    const goBack = () => {
      common_vendor.index.navigateBack();
      closeMindBox();
    };
    const loadTaskDetail = async (id) => {
      await getDetail(id);
    };
    const click = (item) => {
      currentIndex.value = item.index;
      if (item.index === 0) {
        showResult.value = 0;
      }
    };
    const gotoMind = () => {
      common_vendor.index.navigateTo({
        url: "/pages/list/MindMap?mindData=" + taskId.value
      });
    };
    const getDetail = async (id) => {
      const res = await api_index.getAiTask(id);
      if (res.data.code == 200) {
        resText.value = res.data.data.taskContent;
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
    common_vendor.onReady(() => {
      common_vendor.index.getSystemInfoSync();
      common_vendor.nextTick$1(() => {
        common_vendor.index.createSelectorQuery().select(".up-detail-container").boundingClientRect((rect) => {
          tabsHeight.value = rect.height;
          textareaHeight.value = navBarHeight.value + tabsHeight.value;
        }).exec();
        common_vendor.index.onWindowResize(() => {
          common_vendor.index.getSystemInfoSync();
          textareaHeight.value = navBarHeight.value + tabsHeight.value;
        });
      });
    });
    common_vendor.onMounted(async () => {
      common_vendor.index.$emit("stopListWatch");
      common_vendor.index.$emit("stopHomeWatch");
      try {
        const res = await common_vendor.index.getSystemInfo();
        const statusBarHeight = res.statusBarHeight;
        const defaultNavBarHeight = res.platform === "ios" ? 44 : 48;
        navBarHeight.value = statusBarHeight + defaultNavBarHeight;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/list/detail.vue:193", "获取设备信息失败:", error);
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(goBack),
        b: common_vendor.p({
          size: "20",
          bold: true,
          name: "close"
        }),
        c: common_vendor.t(taskName.value.slice(0, -4)),
        d: navBarHeight.value + "px",
        e: common_vendor.o(gotoMind),
        f: common_vendor.p({
          type: "primary",
          size: "small",
          text: "思维导图"
        }),
        g: common_vendor.o(click),
        h: common_vendor.p({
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
        i: navBarHeight.value + "px",
        j: common_vendor.p({
          markdown: resText.value
        }),
        k: showResult.value == 0,
        l: textareaHeight.value + "px",
        m: common_vendor.gei(_ctx, "")
      };
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/list/detail.js.map
