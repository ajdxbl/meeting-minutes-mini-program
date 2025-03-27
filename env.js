// let URL = '192.168.110.111:8105'
let URL = '192.168.110.111:8003'
// let URL = '192.168.110.111:8105'

if (process.env.NODE_ENV === 'production') {
  URL = 'www.zxsl.zxmap.cn'
}

let baseURL = `http://${URL}`
let websocket = `ws://${URL}`

if (process.env.NODE_ENV === 'production') {
  baseURL = `https://${URL}/zxch`
  websocket = `wss://${URL}/wss`
}

export default {
	URL,
	baseURL,
	websocket
}
