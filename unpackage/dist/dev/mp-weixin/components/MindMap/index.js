"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const webViewUrl = common_vendor.ref("file:///E:/work/projects/11mobile/meeting/public/mindmap.html");
    return (_ctx, _cache) => {
      return {
        a: webViewUrl.value,
        b: common_vendor.gei(_ctx, "")
      };
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/MindMap/index.js.map
