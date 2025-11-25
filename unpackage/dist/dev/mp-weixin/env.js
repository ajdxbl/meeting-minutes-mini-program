"use strict";
let URL = "192.168.110.113:8003";
let VITE_APP_CLIENT_ID = "be6047b278a7a0f3a0e8313cf7a84383";
let VITE_APP_ENCRYPT = true;
let baseURL = `http://${URL}`;
let websocket = `ws://${URL}/resource/websocket`;
const envConfig = {
  URL,
  baseURL,
  websocket,
  VITE_APP_CLIENT_ID,
  VITE_APP_ENCRYPT
};
exports.envConfig = envConfig;
//# sourceMappingURL=../.sourcemap/mp-weixin/env.js.map
