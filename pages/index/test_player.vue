<template>
	<view>
		<view :class="Class" :style="{display:show?'':'none'}">
			<view v-if="show" style="padding:0 10px;display:flex;flex-direction:row;">
				<view>
					<button size="mini" @click="playStart">{{playing?T_pause:T_play}}</button>
				</view>
				<view style="flex:1"></view>
				<view>
					<button size="mini" @click="shareFile">{{T_download}}</button>
				</view>
			</view>
			<view class="shareFileMsg"></view>
			
			<view v-if="show && showControlUI">
				<view style="padding-top:10px">
					<slider :value="player_position" @change="setPlayerPosition" step="1" max="100" min="0"></slider>
				</view>
				<view style="padding:0 10px;display:flex;flex-direction:row;">
					<view style="flex:1">{{player_currentTime}}</view>
					<view style="flex:1;text-align: right;">{{player_duration}}</view>
				</view>
			</view>
			
			<view class="h5Audio"></view>
		</view>
		<view style="color:#f60">{{statusMsg}}</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';

// 引入 RecordApp 和 $T
let RecordApp, $T;

// 定义响应式数据
const show = ref(false);
const statusMsg = ref("");
const Class = ref(("a"+Math.random()).replace(".",""));
const showControlUI = ref(false);
const useNvuePlayer = ref(false);
const useAppRenderjs = ref(false);
const playing = ref(false);
const player_position = ref(0);
const player_currentTime = ref("00:00");
const player_duration = ref("00:00");
const player_durationNum = ref(0);

// 获取页面实例
const getPage = () => {
    let p = getCurrentInstance().proxy.$parent;
    while(p) {
        if(p.reclog) break;
        p = p.$parent;
    }
    if(!p) {
        const ps = getCurrentPages();
        p = ps[ps.length - 1];
    }
    return p;
};

// 记录日志
const reclog = (...args) => {
    const p = getPage();
    p.reclog.apply(p, args);
};

// 获取文本
const getTexts = () => {
    return {
        T_pause: $T?$T("oozQ::暂停播放",":Pause"):"",
        T_play: $T?$T("PPxS::播放",":Play"):"",
        T_download: $T?$T("jtJH::下载保存",":Download and save"):""
    };
};

// 设置状态信息
const status = (msg) => {
    msg = msg?$T("w7J2::播放器创建中：",":Player is being created: ")+msg:"";
    statusMsg.value = msg;
    if(msg) RecordApp.CLog(msg);
};

// 格式化时间
const formatTime = (ms, showSS) => {
    let ss = ms % 1000;
    ms = (ms - ss) / 1000;
    let s = ms % 60;
    ms = (ms - s) / 60;
    let m = ms % 60;
    ms = (ms - m) / 60;
    let h = ms, v = "";
    if(h > 0) v += (h < 10?"0":"") + h + ":";
    v += (m < 10?"0":"") + m + ":";
    v += (s < 10?"0":"") + s;
    if(showSS) v += "″" + ("00" + ss).substr(-3);
    return v;
};

// 创建要播放的音频
const createAudio = (type, aBuf0, mime0, aBuf, duration, mime) => {
    show.value = false;
    status("");
    playing.value = false;
    player_durationNum.value = duration;
    player_duration.value = formatTime(duration);
    player_currentTime.value = "00:00";
    player_position.value = 0;
    const fileName = "recordapp-" + Date.now() + "." + type;
    
    const okEnd = () => {
        show.value = true;
        status("");
        RecordApp.CLog($T("GXCV::播放器创建完成，可以播放了",":The player is created and can be played"));
    };

    // 使用uni自带的播放器播放，nvue里面不支持h5播放
    if(useNvuePlayer.value) {
        showControlUI.value = true;
        const saveBuf = (tag, sPath, sBuffer, next) => {
            RecordApp.UniSaveLocalFile(sPath, sBuffer, (path) => {
                reclog(tag + $T("FtgC::文件已保存在：",":File has been saved at: ") + path);
                next(path);
            }, (err) => {
                status(tag + $T("9AGy::保存文件失败，将无法播放：",":Failed to save the file and will not be able to play it: ") + err);
            });
        };
        status($T("4xcp::正在将数据保存成本地文件以供播放...",":Saving data to local file for playback..."));
        let path = "", wavPath = "";
        const saveOk = () => {
            playUrl.value = path;
            playUrl_wav.value = wavPath;
            okEnd();
        };
        saveBuf("", fileName, aBuf0, (p) => {
            path = p;
            if(aBuf === aBuf0) {
                saveOk();
                return;
            }
            saveBuf($T("fU7N::[转码成wav播放]",":[Transcode to wav for playback]"), fileName + ".wav", aBuf, (p) => {
                wavPath = p;
                saveOk();
            });
        });
        const setPosFn = (e) => {
            const val = e.detail.value;
            if(!audio.value) playFn();
            const time = Math.round(player_durationNum.value * val / 100);
            audio.value.seek(time / 1000);
            audio.value.play();
        };
        const playFn = () => {
            const sid = playSid.value;
            if(audio.value) {
                if(audio.value.sid === sid) {
                    if(audio.value.paused) {
                        audio.value.play();
                    } else {
                        audio.value.pause();
                    }
                    return;
                }
                stopFn();
            }
            audio.value = uni.createInnerAudioContext();
            audio.value.src = playUrl_wav.value || playUrl.value;
            audio.value.sid = sid;
            
            audio.value.onError((res) => {
                reclog($T("JRu4::onError 播放错误：",":onError Playback error: ") + res.errMsg, 1);
            });
            audio.value.timer = setInterval(() => {
                if(playSid.value !== sid) return;
                if(!audio.value.duration) return;
                const dur = Math.round(audio.value.duration * 1000);
                const cur = Math.round(audio.value.currentTime * 1000);
                const pos = !dur?0:Math.min(100, Math.round(cur / dur * 100));
                playing.value = !audio.value.paused;
                player_durationNum.value = dur;
                player_duration.value = formatTime(dur);
                player_currentTime.value = formatTime(cur);
                player_position.value = pos;
            }, 100);
            
            audio.value.seek(0);
            audio.value.play();
            if(playUrl_wav.value) {
                status($T("7ity::使用转码的wav播放",":Play using transcoded wav"));
            }
        };
        
        const saveFileFn = () => {
            reclog($T("OAiD::{1}字节文件已保存在：",":The {1} byte file has been saved at: ", 0, aBuf0.byteLength) + path, 2);
        };
        return;
    }

    // ... 其他环境的处理代码 ...

    // 当前环境未适配播放方式
    show.value = false;
    reclog($T("B1fH::当前环境未适配播放方式",":The current environment does not adapt to the playback method"), 1);
};

const stopFn = () => {
	if(audio.value) {
			clearInterval(audio.value.timer);
			try {
					audio.value.stop();
			} catch(e) {}
			audio.value.destroy();
	}
};

// 直接设置播放数据 或 转码成wav播放
const setPlayBytes = (aBuf, aBuf_renderjs, duration, mime, recSet, Recorder) => {
    show.value = false;
    playStop();
    playSid.value = (playSid.value || 0) + 1;
    status("");
    let aBuf0 = aBuf, mime0 = mime;
    if(!aBuf) {
        return;
    }
    RecordApp = Recorder.RecordApp;
    $T = Recorder.i18n.$T;
    const o = getTexts();
    for(const k in o) {
        this[k] = o[k];
    }
    
    const end = () => {
        createAudio(recSet.type, aBuf0, mime0, aBuf, duration, mime);
    };

    if(!RecordApp.UniIsApp() || RecordApp.UniWithoutAppRenderjs && !useAppRenderjs.value) {
        const wav = Recorder[recSet.type + "2wav"];
        const t1 = Date.now();
        if(!wav) return end();
        let wavData = aBuf;
        if(recSet.type === "pcm") wavData = { sampleRate: recSet.sampleRate, bitRate: recSet.bitRate, blob: aBuf };
        status($T("bHhO::正在转码成wav...",":Converting to wav..."));
        wav(wavData, (wavBuf, dur, mie) => {
            aBuf = wavBuf;
            duration = dur;
            mime = mie;
            reclog($T("MhM5::已转码成wav以供播放，耗时{1}ms",":Transcoded to wav for playback, takes {1}ms", 0, Date.now() - t1));
            end();
        }, (msg) => {
            reclog($T("oSeh::转码成wav失败：",":Transcoding to wav failed: ") + msg, 1);
            end();
        });
    } else {
        // App里面到renderjs中进行转码，如果逻辑层加载了编码器，可以去掉这段代码直接走上面的逻辑
        const cb = RecordApp.UniMainCallBack((val) => { // 接收renderjs数据回调
            if(val.errMsg) {
                reclog($T("LU2T::转码成wav失败：",":Transcoding to wav failed: ") + val.errMsg, 1);
                end();
                return;
            }
            if(val.ok === 2) {
                end();
                return;
            } // 未转码
            reclog($T("65fk::已转码成wav以供播放，耗时{1}ms",":Transcoded to wav for playback, takes {1}ms", 0, Date.now() - cbT1));
            aBuf = RecordApp.UniMainTakeBigBytes(val.dataId);
            duration = val.dur;
            mime = val.mie;
            end();
        });
        let bigBytes = null, bt1 = 0, cbT1 = Date.now();
        if(!aBuf_renderjs) {
            bigBytes = aBuf0;
            bt1 = Date.now();
            aBuf_renderjs = "BigBytes";
            RecordApp.CLog("[播放器]正在将" + aBuf0.byteLength + "字节音频数据发送到renderjs，因为可能需要转码成wav，可能会比较慢");
        }
        status($T("XkoT::正在调用renderjs处理音频数据，此格式如果提供了{1}2wav，将会转码成wav，会比较耗时...",":Renderjs is being called to process audio data. If {1}2wav is provided in this format, it will be transcoded into wav, which will be more time-consuming...", 0, recSet.type));
        RecordApp.UniWebViewVueCall(getPage(), `
            if(${bt1}) RecordApp.CLog("[播放器]完成传输${aBuf0.byteLength}字节的数据到renderjs，耗时" + (Date.now() - ${bt1}) + "ms");
            let recSet = ${JSON.stringify(recSet)}, aBuf0 = ${aBuf_renderjs}, aBuf = aBuf0, duration, mime;
            const end = (err) => {
                This.player_buffer = aBuf;
                const t1 = Date.now();
                if(err) return RecordApp.UniWebViewSendToMain({ action: "${cb}", errMsg: err });
                if(aBuf === aBuf0) return RecordApp.UniWebViewSendToMain({ action: "${cb}", ok: 2 });
                RecordApp.CLog("[播放器]开始传输" + aBuf.byteLength + "字节的数据回逻辑层，可能会比较慢");
                RecordApp.UniWebViewSendBigBytesToMain(aBuf, (dataId) => {
                    RecordApp.CLog("[播放器]完成传输" + aBuf.byteLength + "字节的数据回逻辑层，耗时" + (Date.now() - t1) + "ms");
                    RecordApp.UniWebViewSendToMain({ action: "${cb}", ok: 1, dataId: dataId, dur: duration, mie: mime });
                }, end);
            };
            const wav = Recorder[recSet.type + "2wav"];
            if(!wav) return end();
            let wavData = aBuf;
            if(recSet.type === "pcm") wavData = { sampleRate: recSet.sampleRate, bitRate: recSet.bitRate, blob: aBuf };
            wav(wavData, (wavBuf, dur, mie) => {
                aBuf = wavBuf;
                duration = dur;
                mime = mie;
                end();
            }, (msg) => {
                end("${$T("mzxq::转码成wav失败：",":Transcoding to wav failed: ")}" + msg);
            });
        `, bigBytes);
    }
};

// 分享文件
const shareFile = () => {
    saveFileFn();
};

// 开始播放
const playStart = () => {
    playFn();
};

// 停止播放
const playStop = () => {
    if(stopFn) stopFn();
};

// 设置播放器位置
const setPlayerPosition = (e) => {
    setPosFn(e);
};

// 导出方法和数据
defineExpose({
    shareFile,
    playStart,
    playStop,
    setPlayerPosition,
    setPlayBytes
});
</script>

<style>
</style>