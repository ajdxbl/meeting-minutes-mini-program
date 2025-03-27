"use strict";
const common_vendor = require("../common/vendor.js");
const mixins = {
  data() {
    return {};
  },
  methods: {
    gotoPage(url, type = "nav") {
      if (type === "nav") {
        common_vendor.index.navigateTo({
          url
        });
      } else {
        common_vendor.index.switchTab({
          url
        });
      }
    }
  },
  computed: {
    hasLogin() {
      return common_vendor.index.getStorageSync("isLogined");
    }
  }
};
exports.mixins = mixins;
//# sourceMappingURL=../../.sourcemap/mp-weixin/mixins/index.js.map
