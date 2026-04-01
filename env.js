let URL = '192.168.10.111:8003'
// let URL = '192.168.10.113:8003'
// let URL = 'www.zxsl.zxmap.cn/ai-api'

let VOLC_ASR_APP_KEY = '7951392331'
let VOLC_ASR_ACCESS_KEY = 'P_2tMdvGRhSpxcXjA-Sv3h7eudOispnr'
let VOLC_ASR_RESOURCE_ID = 'volc.seedasr.sauc.duration'
let VOLC_ASR_WS_URL = 'wss://openspeech.bytedance.com/api/v3/sauc/bigmodel_async'

let WEB_FILE_PICKER_URL = 'http://192.168.10.110:5501/input.html'
// let WEB_FILE_PICKER_URL = 'https://www.zxsl.zxmap.cn/input_html'


// 客户端id
let VITE_APP_CLIENT_ID = 'be6047b278a7a0f3a0e8313cf7a84383'
let VITE_APP_ENCRYPT = true

if (process.env.NODE_ENV === 'production') {
  URL = 'www.zxsl.zxmap.cn/ai-api'
  WEB_FILE_PICKER_URL = "https://www.zxsl.zxmap.cn/input_html"
}

let baseURL = `https://${URL}`
let websocket = `ws://${URL}/resource/websocket`

if (process.env.NODE_ENV === 'production') {
  baseURL = `https://${URL}`
  websocket = `wss://${URL}/resource/websocket`
}

export default {
	URL,
	baseURL,
	websocket,
	VOLC_ASR_APP_KEY,
	VOLC_ASR_ACCESS_KEY,
	VOLC_ASR_RESOURCE_ID,
	VOLC_ASR_WS_URL,
	WEB_FILE_PICKER_URL,
  VITE_APP_CLIENT_ID,
  VITE_APP_ENCRYPT
}
