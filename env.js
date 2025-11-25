let URL = '192.168.110.113:8003'
// let URL = 'www.zxsl.zxmap.cn/ai-api'

// 客户端id
let VITE_APP_CLIENT_ID = 'be6047b278a7a0f3a0e8313cf7a84383'
let VITE_APP_ENCRYPT = true

if (process.env.NODE_ENV === 'production') {
  URL = 'www.zxsl.zxmap.cn/ai-api'
}

let baseURL = `http://${URL}`
let websocket = `wss://${URL}/resource/websocket`

if (process.env.NODE_ENV === 'production') {
  baseURL = `https://${URL}`
  websocket = `wss://${URL}/resource/websocket`
}

export default {
	URL,
	baseURL,
	websocket,
  VITE_APP_CLIENT_ID,
  VITE_APP_ENCRYPT
}
