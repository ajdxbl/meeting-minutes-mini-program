"use strict";
const common_vendor = require("../common/vendor.js");
const utils_globalRecorder = require("../utils/globalRecorder.js");
const globalMixin = {
  setup() {
    const recordingVisible = common_vendor.ref(false);
    setInterval(() => {
      recordingVisible.value = utils_globalRecorder.isRecording();
    }, 500);
    return { recordingVisible };
  }
};
exports.globalMixin = globalMixin;
//# sourceMappingURL=../../.sourcemap/mp-weixin/mixins/index.js.map
