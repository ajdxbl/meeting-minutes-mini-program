"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  __name: "palyer",
  props: {
    reclog: {
      type: Function,
      required: true
    }
  },
  setup(__props, { expose: __expose }) {
    let RecordApp, $T;
    const show = common_vendor.ref(false);
    const statusMsg = common_vendor.ref("");
    const Class = common_vendor.ref("a" + Math.random().toString().replace(".", ""));
    const showControlUI = common_vendor.ref(false);
    const useNvuePlayer = common_vendor.ref(true);
    const useAppRenderjs = common_vendor.ref(false);
    const playing = common_vendor.ref(false);
    const player_position = common_vendor.ref(0);
    const player_currentTime = common_vendor.ref("00:00");
    const player_duration = common_vendor.ref("00:00");
    const player_durationNum = common_vendor.ref(0);
    const playUrl = common_vendor.ref("");
    const playUrl_wav = common_vendor.ref("");
    const audio = common_vendor.ref(null);
    const playSide = common_vendor.ref(0);
    common_vendor.ref(null);
    const T_pause = common_vendor.ref("");
    const T_play = common_vendor.ref("");
    const T_download = common_vendor.ref("");
    const aBuf0New = common_vendor.ref();
    const pathNew = common_vendor.ref();
    const props = __props;
    const getTexts = () => {
      return {
        T_pause: $T ? $T("oozQ::暂停播放", ":Pause") : "",
        T_play: $T ? $T("PPxS::播放", ":Play") : "",
        T_download: $T ? $T("jtJH::下载保存", ":Download and save") : ""
      };
    };
    const getPage = (type) => {
      const instance = common_vendor.getCurrentInstance();
      let p = null;
      if (instance) {
        p = instance.proxy.$parent;
      }
      while (p) {
        if (p.reclog) {
          return p;
        }
        p = p.$parent;
      }
      const ps = getCurrentPages();
      p = ps[ps.length - 1];
      p.data;
      return p;
    };
    const reclog = (...args) => {
      const p = getPage();
      if (props.reclog) {
        props.reclog.apply(p, args);
      } else {
        common_vendor.index.__f__("error", "at pages/index/palyer.vue:102", "reclog 方法未通过 props 传递");
      }
    };
    const status = (msg) => {
      msg = msg ? $T("w7J2::播放器创建中：", ":Player is being created: ") + msg : "";
      statusMsg.value = msg;
      if (msg)
        reclog(msg);
    };
    const formatTime = (ms, showSS) => {
      let ss = ms % 1e3;
      ms = (ms - ss) / 1e3;
      let s = ms % 60;
      ms = (ms - s) / 60;
      let m = ms % 60;
      ms = (ms - m) / 60;
      let h = ms, v = "";
      if (h > 0)
        v += (h < 10 ? "0" : "") + h + ":";
      v += (m < 10 ? "0" : "") + m + ":";
      v += (s < 10 ? "0" : "") + s;
      if (showSS)
        v += "″" + ("00" + ss).substr(-3);
      return v;
    };
    const createAudio = (type, aBuf0, mime0, aBuf, duration, mime) => {
      show.value = false;
      status("");
      playing.value = false;
      player_durationNum.value = duration;
      player_duration.value = formatTime(duration);
      player_currentTime.value = "00:00";
      player_position.value = 0;
      aBuf0New.value = aBuf0;
      var fileName = "recordapp-" + Date.now() + "." + type;
      var okEnd = () => {
        show.value = true;
        status("");
        RecordApp.CLog($T("GXCV::播放器创建完成，可以播放了", ":The player is created and can be played"));
      };
      if (useNvuePlayer.value) {
        showControlUI.value = true;
        var saveBuf = (tag, sPath, sBuffer, next) => {
          RecordApp.UniSaveLocalFile(sPath, sBuffer, (path2) => {
            reclog(tag + $T("FtgC::文件已保存在：", ":File has been saved at: ") + path2);
            next(path2);
          }, (err) => {
            status(tag + $T("9AGy::保存文件失败，将无法播放：", ":Failed to save the file and will not be able to play it: ") + err);
          });
        };
        status($T("4xcp::正在将数据保存成本地文件以供播放...", ":Saving data to local file for playback..."));
        var path = "", wavPath = "";
        var saveOk = () => {
          playUrl.value = path;
          playUrl_wav.value = wavPath;
          okEnd();
        };
        saveBuf("", fileName, aBuf0, (p) => {
          path = p;
          pathNew.value = path;
          if (aBuf == aBuf0) {
            saveOk();
            return;
          }
          saveBuf($T("fU7N::[转码成wav播放]", ":[Transcode to wav for playback]"), fileName + ".wav", aBuf, (p2) => {
            wavPath = p2;
            saveOk();
          });
        });
        return;
      }
      show.value = false;
      reclog($T("B1fH::当前环境未适配播放方式", ":The current environment does not adapt to the playback method"), 1);
    };
    const setPosFn = (e) => {
      var val = e.detail.value;
      if (!audio.value)
        playFn();
      var time = Math.round(player_durationNum.value * val / 100);
      audio.value.seek(time / 1e3);
      audio.value.play();
    };
    const playFn = () => {
      var sid = playSide.value;
      if (audio.value) {
        if (audio.value.sid == sid) {
          if (audio.value.paused) {
            audio.value.play();
          } else {
            audio.value.pause();
          }
          return;
        }
        stopFn();
      }
      audio.value = common_vendor.index.createInnerAudioContext();
      audio.value.src = playUrl_wav.value || playUrl.value;
      audio.value.sid = sid;
      audio.value.onError((res) => {
        reclog($T("JRu4::onError 播放错误：", ":onError Playback error: ") + res.errMsg, 1);
      });
      audio.value.timer = setInterval(() => {
        if (playSide.value != sid)
          return;
        if (!audio.value.duration)
          return;
        var dur = Math.round(audio.value.duration * 1e3);
        var cur = Math.round(audio.value.currentTime * 1e3);
        var pos = !dur ? 0 : Math.min(100, Math.round(cur / dur * 100));
        playing.value = !audio.value.paused;
        player_durationNum.value = dur;
        player_duration.value = formatTime(dur);
        player_currentTime.value = formatTime(cur);
        player_position.value = pos;
      }, 100);
      audio.value.seek(0);
      audio.value.play();
      if (playUrl_wav.value) {
        status($T("7ity::使用转码的wav播放", ":Play using transcoded wav"));
      }
    };
    const stopFn = () => {
      if (audio.value) {
        clearInterval(audio.value.timer);
        try {
          audio.value.stop();
        } catch (e) {
        }
        audio.value.destroy();
      }
    };
    const saveFileFn = () => {
      reclog($T("OAiD::{1}字节文件已保存在：", ":The {1} byte file has been saved at: ", 0, aBuf0New.value.byteLength) + pathNew.value, 2);
      var sys = common_vendor.wx$1.getSystemInfoSync();
      if (sys.platform == "devtools") {
        common_vendor.wx$1.saveVideoToPhotosAlbum({
          //开发工具可以直接弹出保存对话框
          filePath: playUrl.value,
          success: () => {
            reclog($T("bWZ1::保存文件成功", ":File saved successfully"));
          },
          fail: (e) => {
            reclog($T("3v4Y::保存文件失败：", ":Failed to save file: ") + e.errMsg);
          }
        });
        return;
      }
      common_vendor.wx$1.shareFileMessage({
        filePath: playUrl.value,
        success: () => {
          reclog($T("5Zi2::分享文件成功，请到聊天中找到文件消息，保存即可", ":File sharing is successful. Please find the file message in the chat and save it."));
        },
        fail: (e) => {
          reclog($T("nSDU::分享文件失败：", ":Failed to share file: ") + e.errMsg);
        }
      });
    };
    const shareFile = () => {
      saveFileFn();
    };
    const playStart = () => {
      playFn();
    };
    const playStop = () => {
      if (stopFn)
        stopFn();
    };
    const setPlayerPosition = (e) => {
      setPosFn(e);
    };
    const setPlayBytes = (aBuf, aBuf_renderjs, duration, mime, recSet, Recorder) => {
      show.value = false;
      playStop();
      playSide.value = (playSide.value || 0) + 1;
      status("");
      var aBuf0 = aBuf, mime0 = mime;
      if (!aBuf) {
        return;
      }
      RecordApp = Recorder.RecordApp;
      $T = Recorder.i18n.$T;
      var o = getTexts();
      T_pause.value = o.T_pause;
      T_play.value = o.T_play;
      T_download.value = o.T_download;
      var end = () => {
        createAudio(recSet.type, aBuf0, mime0, aBuf, duration);
      };
      if (!RecordApp.UniIsApp() || RecordApp.UniWithoutAppRenderjs && !useAppRenderjs.value) {
        var wav = Recorder[recSet.type + "2wav"], t1 = Date.now();
        if (!wav)
          return end();
        var wavData = aBuf;
        if (recSet.type == "pcm")
          wavData = { sampleRate: recSet.sampleRate, bitRate: recSet.bitRate, blob: aBuf };
        status($T("bHhO::正在转码成wav...", ":Converting to wav..."));
        wav(wavData, (wavBuf, dur, mie) => {
          aBuf = wavBuf;
          duration = dur;
          mime = mie;
          reclog($T("MhM5::已转码成wav以供播放，耗时{1}ms", ":Transcoded to wav for playback, takes {1}ms", 0, Date.now() - t1));
          end();
        }, (msg) => {
          reclog($T("oSeh::转码成wav失败：", ":Transcoding to wav failed: ") + msg, 1);
          end();
        });
      } else {
        var cb = RecordApp.UniMainCallBack((val) => {
          if (val.errMsg) {
            reclog($T("LU2T::转码成wav失败：", ":Transcoding to wav failed: ") + val.errMsg, 1);
            end();
            return;
          }
          if (val.ok == 2) {
            end();
            return;
          }
          reclog($T("65fk::已转码成wav以供播放，耗时{1}ms", ":Transcoded to wav for playback, takes {1}ms", 0, Date.now() - cbT1));
          aBuf = RecordApp.UniMainTakeBigBytes(val.dataId);
          duration = val.dur;
          mime = val.mie;
          end();
        });
        var bigBytes = null, bt1 = 0, cbT1 = Date.now();
        if (!aBuf_renderjs) {
          bigBytes = aBuf0;
          bt1 = Date.now();
          aBuf_renderjs = "BigBytes";
          RecordApp.CLog("[播放器]正在将" + aBuf0.byteLength + "字节音频数据发送到renderjs，因为可能需要转码成wav，可能会比较慢");
        }
        status($T("XkoT::正在调用renderjs处理音频数据，此格式如果提供了{1}2wav，将会转码成wav，会比较耗时...", ":Renderjs is being called to process audio data. If {1}2wav is provided in this format, it will be transcoded into wav, which will be more time-consuming...", 0, recSet.type));
        RecordApp.UniWebViewVueCall(getPage(), `
			if(${bt1})RecordApp.CLog("[播放器]完成传输${aBuf0.byteLength}字节的数据到renderjs，耗时"+(Date.now()-${bt1})+"ms");
			var recSet=${JSON.stringify(recSet)}, aBuf0=${aBuf_renderjs}, aBuf=aBuf0, duration, mime;
			var end=function(err){
				This.player_buffer=aBuf,t1=Date.now();
				if(err) return RecordApp.UniWebViewSendToMain({action:"${cb}",errMsg:err});
				if(aBuf==aBuf0) return RecordApp.UniWebViewSendToMain({action:"${cb}",ok:2});
				RecordApp.CLog("[播放器]开始传输"+aBuf.byteLength+"字节的数据回逻辑层，可能会比较慢");
				RecordApp.UniWebViewSendBigBytesToMain(aBuf,function(dataId){//数据可能很大
					RecordApp.CLog("[播放器]完成传输"+aBuf.byteLength+"字节的数据回逻辑层，耗时"+(Date.now()-t1)+"ms");
					RecordApp.UniWebViewSendToMain({action:"${cb}",ok:1,dataId:dataId,dur:duration,mie:mime});
				},end);
			};
			var wav=Recorder[recSet.type+"2wav"];
			if(!wav) return end();
			var wavData=aBuf;
			if(recSet.type=="pcm") wavData={ sampleRate:recSet.sampleRate,bitRate:recSet.bitRate,blob:aBuf };
			wav(wavData,function(wavBuf,dur,mie){
				aBuf=wavBuf; duration=dur; mime=mie;
				end();
			},function(msg){
				end("${$T("mzxq::转码成wav失败：", ":Transcoding to wav failed: ")}"+msg);
			});
		`, bigBytes);
      }
    };
    __expose({
      shareFile,
      playStart,
      playStop,
      setPlayerPosition,
      setPlayBytes
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: show.value
      }, show.value ? {
        b: common_vendor.t(playing.value ? T_pause.value : T_play.value),
        c: common_vendor.o(playStart),
        d: common_vendor.t(T_download.value),
        e: common_vendor.o(shareFile)
      } : {}, {
        f: show.value && showControlUI.value
      }, show.value && showControlUI.value ? {
        g: player_position.value,
        h: common_vendor.o(setPlayerPosition),
        i: common_vendor.t(player_currentTime.value),
        j: common_vendor.t(player_duration.value)
      } : {}, {
        k: common_vendor.n(Class.value),
        l: show.value ? "" : "none",
        m: common_vendor.t(statusMsg.value),
        n: common_vendor.gei(_ctx, "")
      });
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/palyer.js.map
