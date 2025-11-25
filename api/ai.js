import request from './request'


// 发送信息
export const sendChatProcess = (params) => {
	return request.post('/business/meeting/chat/process',params)
} 