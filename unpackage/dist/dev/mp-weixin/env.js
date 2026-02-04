"use strict";
let URL = "www.zxsl.zxmap.cn/ai-api";
let VITE_APP_CLIENT_ID = "be6047b278a7a0f3a0e8313cf7a84383";
let VITE_APP_ENCRYPT = true;
let baseURL = `https://${URL}`;
let websocket = `ws://${URL}/resource/websocket`;
const env = {
  URL,
  baseURL,
  websocket,
  VITE_APP_CLIENT_ID,
  VITE_APP_ENCRYPT
};
exports.env = env;
//# sourceMappingURL=../.sourcemap/mp-weixin/env.js.map
