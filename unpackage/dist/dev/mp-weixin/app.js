"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const uni_modules_uviewPlus_index = require("./uni_modules/uview-plus/index.js");
const mixins_index = require("./mixins/index.js");
if (!Math) {
  "./pages/home/index.js";
  "./pages/list/index.js";
  "./pages/list/detail.js";
  "./pages/list/MindMap.js";
  "./pages/login.js";
  "./pages/my/index.js";
  "./pages/my/test.js";
  "./pages/my/opinion.js";
  "./subPackages/record/index.js";
  "./subPackages/upload/index.js";
}
const _sfc_main = {
  __name: "App",
  setup(__props) {
    common_vendor.onLaunch(() => {
      common_vendor.index.__f__("log", "at App.vue:5", "App Launch!");
    });
    common_vendor.onShow(() => {
      common_vendor.index.__f__("log", "at App.vue:8", "App Show!");
    });
    common_vendor.onHide(() => {
      common_vendor.index.__f__("log", "at App.vue:11", "App Hide!");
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
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
