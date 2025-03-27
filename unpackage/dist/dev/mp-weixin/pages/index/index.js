"use strict";
const common_vendor = require("../../common/vendor.js");
require("../../uni_modules/Recorder-UniCore/app-uni-support.js");
const common_assets = require("../../common/assets.js");
require("../../api/request.js");
const store_index = require("../../store/index.js");
if (!Array) {
  const _easycom_uni_file_picker2 = common_vendor.resolveComponent("uni-file-picker");
  const _easycom_up_icon2 = common_vendor.resolveComponent("up-icon");
  (_easycom_uni_file_picker2 + _easycom_up_icon2)();
}
const _easycom_uni_file_picker = () => "../../uni_modules/uni-file-picker/components/uni-file-picker/uni-file-picker.js";
const _easycom_up_icon = () => "../../uni_modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  (_easycom_uni_file_picker + _easycom_up_icon + Player)();
}
const Player = () => "./palyer.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const appUseH5Rec = common_vendor.ref(false);
    const recpowerx = common_vendor.ref(0);
    const recpowert = common_vendor.ref("");
    const reclogs = common_vendor.ref([]);
    var vue3This = common_vendor.getCurrentInstance().proxy;
    const navBarHeight = common_vendor.ref(0);
    const userAvatarUrl = common_vendor.ref(common_assets.pic);
    const recIng = common_vendor.ref(false);
    const recStopStu = common_vendor.ref(false);
    common_vendor.ref([]);
    const userStore = store_index.useAuthStore();
    const userId = common_vendor.ref(userStore.userId);
    common_vendor.onMounted(async () => {
      try {
        const res = await common_vendor.index.getSystemInfo();
        const statusBarHeight = res.statusBarHeight;
        const defaultNavBarHeight = res.platform === "ios" ? 44 : 48;
        navBarHeight.value = statusBarHeight + defaultNavBarHeight;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:133", "获取设备信息失败:", error);
      }
      recReq();
      reclog("onMounted");
      vue3This.isMounted = true;
      common_vendor.RecordApp.UniPageOnShow(vue3This);
    });
    common_vendor.onUnmounted(() => {
      common_vendor.RecordApp.Stop();
    });
    common_vendor.onShow(() => {
      reclog("onShow");
      if (vue3This.isMounted)
        common_vendor.RecordApp.UniPageOnShow(vue3This);
    });
    var currentKeyTag = () => {
      if (!common_vendor.RecordApp.Current)
        return "[?]";
      return common_vendor.RecordApp.Current.Key;
    };
    var recReq = () => {
      if (appUseH5Rec.value) {
        common_vendor.RecordApp.UniNativeUtsPlugin = null;
      } else {
        common_vendor.RecordApp.UniNativeUtsPlugin = { nativePlugin: true };
      }
      if (common_vendor.RecordApp.UniIsApp()) {
        common_vendor.RecordApp.UniWebViewVueCall(vue3This, 'this.testCall("这里测试一下直接调用renderjs中的方法")');
      }
      reclog("正在请求录音权限...");
      common_vendor.RecordApp.UniWebViewActivate(vue3This);
      common_vendor.RecordApp.RequestPermission(() => {
        reclog(currentKeyTag() + " 已获得录音权限，可以开始录音了", 2);
      }, (msg, isUserNotAllow) => {
        if (isUserNotAllow) {
          common_vendor.wx$1.showModal({
            title: "需要录音权限",
            content: "请到设置中允许小程序访问麦克风",
            confirmText: "打开设置",
            success: (res) => {
              if (res.confirm)
                common_vendor.wx$1.openSetting();
            }
          });
        }
        reclog(currentKeyTag() + " " + (isUserNotAllow ? "isUserNotAllow," : "") + "请求录音权限失败：" + msg, 1);
      });
    };
    var recStart = () => {
      recIng.value = true;
      reclog(currentKeyTag() + " 正在打开...");
      common_vendor.RecordApp.UniWebViewActivate(vue3This);
      common_vendor.RecordApp.Start({
        type: "wav",
        sampleRate: 16e3,
        bitRate: 16,
        onProcess: (buffers, powerLevel, duration, sampleRate, newBufferIdx, asyncEnd) => {
          recpowerx.value = powerLevel;
          recpowert.value = formatTime(duration, 1) + " / " + powerLevel;
          if (vue3This.waveView) {
            vue3This.waveView.input(buffers[buffers.length - 1], powerLevel, sampleRate);
          }
        },
        onProcess_renderjs: `function(buffers,powerLevel,duration,sampleRate,newBufferIdx,asyncEnd){
			//App中在这里修改buffers才会改变生成的音频文件
			//App中是在renderjs中进行的可视化图形绘制，因此需要写在这里，this是renderjs模块的this（也可以用This变量）；如果代码比较复杂，请直接在renderjs的methods里面放个方法xxxFunc，这里直接使用this.xxxFunc(args)进行调用
			if(this.waveView){
				this.waveView.input(buffers[buffers.length-1],powerLevel,sampleRate);
			}
		}`,
        takeoffEncodeChunk: !vue3This.takeoffEncodeChunkSet ? null : (chunkBytes) => {
        },
        takeoffEncodeChunk_renderjs: !vue3This.takeoffEncodeChunkSet ? null : `function(chunkBytes){
			//App中这里可以做一些仅在renderjs中才生效的事情，不提供也行，this是renderjs模块的this（也可以用This变量）
		}`,
        start_renderjs: `function(){
			//App中可以放一个函数，在Start成功时renderjs中会先调用这里的代码，this是renderjs模块的this（也可以用This变量）
			//放一些仅在renderjs中才生效的事情，比如初始化，不提供也行
		}`,
        stop_renderjs: `function(aBuf,duration,mime){
			//App中可以放一个函数，在Stop成功时renderjs中会先调用这里的代码，this是renderjs模块的this（也可以用This变量）
			this.audioData=aBuf; //留着给Stop时进行转码成wav播放
		}`
      }, () => {
        reclog(currentKeyTag() + " 录制中 wav" + (appUseH5Rec.value ? " appUseH5Rec" : ""), 2);
        common_vendor.RecordApp.UniFindCanvas(vue3This, [".recwave-WaveView"], `
			this.waveView=Recorder.WaveView({compatibleCanvas:canvas1, width:300, height:100});
		`, (canvas1) => {
          vue3This.waveView = common_vendor.Recorder.WaveView({ compatibleCanvas: canvas1, width: 300, height: 100 });
        });
      }, (msg) => {
        reclog(currentKeyTag() + " 开始录音失败：" + msg, 1);
      });
    };
    const recUploadLast = async (blob) => {
      const tempFilePath = await new Promise((resolve) => {
        const fs = common_vendor.wx$1.getFileSystemManager();
        const fileName = `rec_${Date.now()}.wav`;
        fs.writeFile({
          filePath: common_vendor.wx$1.env.USER_DATA_PATH + "/" + fileName,
          data: blob,
          encoding: "binary",
          success: () => resolve(common_vendor.wx$1.env.USER_DATA_PATH + "/" + fileName)
        });
      });
      common_vendor.index.uploadFile({
        url: "http://192.168.110.111:8003/business/contract/analysis",
        filePath: tempFilePath,
        name: "file",
        // 对应后端接收参数名
        formData: {
          sessionKey: userId.value,
          topic: "soundWebSocket"
        },
        header: {
          "Content-Type": "multipart/form-data"
          // 'Authorization': 'Bearer ' + userStore.userInfo.token 
        },
        success: (res) => {
          common_vendor.index.__f__("log", "at pages/index/index.vue:294", "上传成功", JSON.parse(res.data));
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/index/index.vue:297", "上传失败", err);
          common_vendor.index.showToast({ title: "上传失败，请重试", icon: "none" });
        }
      });
    };
    var recStop = async () => {
      reclog("正在结束录音...");
      common_vendor.RecordApp.Stop(async (aBuf, duration, mime) => {
        common_vendor.index.__f__("log", "at pages/index/index.vue:308", "不不行嘛？", aBuf);
        await recUploadLast(aBuf);
        var recSet = (common_vendor.RecordApp.GetCurrentRecOrNull() || { set: { type: "wav" } }).set;
        reclog("已录制[" + mime + "]：" + formatTime(duration, 1) + " " + aBuf.byteLength + "字节 " + recSet.sampleRate + "hz " + recSet.bitRate + "kbps", 2);
        var aBuf_renderjs = "this.audioData";
        await vue3This.$refs.player.setPlayBytes(aBuf, aBuf_renderjs, duration, mime, recSet, common_vendor.Recorder);
      }, (msg) => {
        reclog("结束录音失败：" + msg, 1);
      });
    };
    const recPause = () => {
      recStopStu.value = true;
      if (common_vendor.RecordApp.GetCurrentRecOrNull()) {
        common_vendor.RecordApp.Pause();
        reclog("已暂停");
      }
    };
    const recResume = () => {
      recStopStu.value = false;
      if (common_vendor.RecordApp.GetCurrentRecOrNull()) {
        common_vendor.RecordApp.Resume();
        reclog("继续录音中...");
      }
    };
    const reclog = (msg, color) => {
      var now = /* @__PURE__ */ new Date();
      var t = ("0" + now.getHours()).substr(-2) + ":" + ("0" + now.getMinutes()).substr(-2) + ":" + ("0" + now.getSeconds()).substr(-2);
      var txt = "[" + t + "]" + msg;
      common_vendor.index.__f__("log", "at pages/index/index.vue:350", txt);
      reclogs.value.splice(0, 0, { txt, color });
    };
    const formatTime = (ms, showSS) => {
      var ss = ms % 1e3;
      ms = (ms - ss) / 1e3;
      var s = ms % 60;
      ms = (ms - s) / 60;
      var m = ms % 60;
      ms = (ms - m) / 60;
      var h = ms, v = "";
      if (h > 0)
        v += (h < 10 ? "0" : "") + h + ":";
      v += (m < 10 ? "0" : "") + m + ":";
      v += (s < 10 ? "0" : "") + s;
      if (showSS)
        v += "″" + ("00" + ss).substr(-3);
      return v;
    };
    var isHBuilder_4_28 = false;
    if ((!vue3This.$root || !vue3This.$root.$scope) && vue3This.$scope) {
      isHBuilder_4_28 = true;
    }
    common_vendor.ref(isHBuilder_4_28);
    const HBuilder_4_28Tips = common_vendor.ref("是否存在兼容问题：" + (isHBuilder_4_28 ? "存在" : "不存在") + "，已知：仅限于使用vue3的组合式API写法时(setup)，在HBuilder 4.28.2024092502上存在和老版本不兼容问题（4.29已修复，其他新的版本未知），无法获取到vue3This.$root下面的属性，老版本4.24无此问题，使用选项式API也无此问题，新版本组件已做好了兼容适配。注意：当存在兼容问题时，别的测试页面中使用到的this.$XXX属性在组合式API中一样可能无法使用，比如this.$parent就不好使了");
    if (isHBuilder_4_28)
      common_vendor.index.__f__("warn", "at pages/index/index.vue:381", HBuilder_4_28Tips.value);
    else
      common_vendor.index.__f__("log", "at pages/index/index.vue:381", HBuilder_4_28Tips.value);
    (function() {
      var vals = ["逻辑层可用：<pre style='white-space:pre-wrap'>"];
      var trace = (val) => {
        if (/func/i.test(typeof val))
          val = "[Func]";
        try {
          val = "" + val;
        } catch (e) {
          val = "[?" + typeof val + "]";
        }
        return '<span style="color:#bbb">=' + val.substr(0, 50) + "</span>";
      };
      for (var k in globalThis) {
      }
      for (var k in this) {
        vals.push("this." + k + trace(this[k]));
      }
      for (var k in this.$) {
        vals.push("this.$." + k + trace(this.$[k]));
      }
      vals.push("this.$root" + trace(this.$root));
      for (var k in this.$root) {
        vals.push("this.$root." + k + trace(this.$root[k]));
      }
      vals.push("this.$root.$vm" + trace(this.$root.$vm));
      vals.push("this.$vm" + trace(this.$vm));
      for (var k in this.$root.$vm) {
        vals.push("this.$root.$vm." + k + trace(this.$root.$vm[k]));
      }
      vals.push("this.$root.$scope" + trace(this.$root.$scope));
      vals.push("this.$scope" + trace(this.$scope));
      if (this.$root.$scope) {
        for (var k in this.$root.$scope) {
          vals.push("this.$root.$scope." + k + trace(this.$root.$scope[k]));
        }
        for (var k in this.$root.$scope.$page) {
          vals.push("this.$root.$scope.$page." + k + trace(this.$root.$scope.$page[k]));
        }
      } else {
        if (this.$scope) {
          for (var k in this.$scope) {
            vals.push("this.$scope." + k + trace(this.$scope[k]));
          }
          for (var k in this.$scope.$page) {
            vals.push("this.$scope.$page." + k + trace(this.$scope.$page[k]));
          }
        }
        for (var k in this.$page) {
          vals.push("this.$page." + k + trace(this.$page[k]));
        }
      }
      vals.push("</pre>");
      traceThisHtml.value = vals.join("\n	");
      setTimeout(() => {
        common_vendor.RecordApp.UniWebViewEval(this, "traceThis__vue3_capi()");
      });
    }).bind(vue3This);
    const traceThisHtml = common_vendor.ref("");
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: userAvatarUrl.value,
        b: navBarHeight.value + "px",
        c: common_vendor.o(($event) => _ctx.value = $event),
        d: common_vendor.p({
          limit: "1",
          ["file-mediatype"]: "all",
          modelValue: _ctx.value
        }),
        e: !recIng.value
      }, !recIng.value ? {
        f: common_vendor.o(common_vendor.unref(recStart)),
        g: common_vendor.p({
          name: "mic",
          color: "#a4a1fb",
          size: "50"
        })
      } : common_vendor.e({
        h: !recStopStu.value
      }, !recStopStu.value ? {
        i: common_vendor.o(recPause),
        j: common_vendor.p({
          name: "pause",
          color: "#a4a1fb",
          size: "50"
        })
      } : {
        k: common_vendor.o(recResume),
        l: common_vendor.p({
          name: "play-right-fill",
          color: "#a4a1fb",
          size: "50"
        })
      }), {
        m: recIng.value
      }, recIng.value ? {
        n: common_vendor.o(common_vendor.unref(recStop)),
        o: common_vendor.p({
          name: "mic-off",
          color: "#a4a1fb",
          size: "50"
        })
      } : {}, {
        p: common_vendor.sr("player", "21f28308-5"),
        q: common_vendor.p({
          reclog
        }),
        r: common_vendor.gei(_ctx, "")
      });
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
