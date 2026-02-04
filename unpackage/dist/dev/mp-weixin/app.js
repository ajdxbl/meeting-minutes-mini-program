"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const uni_modules_uviewPlus_index = require("./uni_modules/uview-plus/index.js");
const mixins_index = require("./mixins/index.js");
if (!Math) {
  "./pages/home/index.js";
  "./pages/list/index.js";
  "./pages/list/detail.js";
  "./pages/list/attachments.js";
  "./pages/list/MindMap.js";
  "./pages/login.js";
  "./pages/agreement/index.js";
  "./pages/invite/index.js";
  "./pages/my/index.js";
  "./pages/my/test.js";
  "./pages/my/opinion.js";
  "./pages/my/team.js";
  "./pages/info/index.js";
  "./pages/info/detail.js";
  "./pages/member/index.js";
  "./pages/team/manage.js";
  "./pages/list/MindMapHandler.js";
  "./subPackages/record/index.js";
  "./subPackages/upload/index.js";
}
const _sfc_main = {
  __name: "App",
  setup(__props) {
    common_vendor.onLaunch(() => {
      common_vendor.index.__f__("log", "at App.vue:9", "App Launch!");
      const updateManager = common_vendor.wx$1.getUpdateManager();
      updateManager.onCheckForUpdate((res) => {
        common_vendor.index.__f__("log", "at App.vue:17", "是否有新版本:", res.hasUpdate);
      });
      updateManager.onUpdateReady(() => {
        common_vendor.wx$1.showModal({
          title: "更新提示",
          content: "发现新版本，是否重启小程序？",
          success(res) {
            if (res.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });
      updateManager.onUpdateFailed(() => {
        common_vendor.wx$1.showModal({
          title: "更新失败",
          content: "新版本下载失败，请删除并重新打开小程序。"
        });
      });
    });
    common_vendor.onShow(() => {
      common_vendor.index.__f__("log", "at App.vue:41", "App Show!");
    });
    common_vendor.onHide(() => {
      common_vendor.index.__f__("log", "at App.vue:44", "App Hide!");
    });
    return () => {
    };
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  const pinia = common_vendor.createPinia();
  app.use(pinia);
  app.use(uni_modules_uviewPlus_index.uviewPlus);
  app.mixin(mixins_index.globalMixin);
  return {
    app,
    pinia
  };
}
if (typeof document === "undefined") {
  global.document = {
    documentElement: { style: {} },
    createElement: () => ({ addEventListener: () => {
    } })
  };
}
try {
  common_vendor.wx$1.setInnerAudioOption({
    obeyMuteSwitch: false,
    mixWithOther: true,
    speakerOn: true
  });
} catch (e) {
  common_vendor.index.__f__("log", "at main.js:53", "setInnerAudioOption error:", e);
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
