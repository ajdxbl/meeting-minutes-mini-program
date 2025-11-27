import request from './request'


// 发送信息
export const sendChatProcess = (params) => {
	return request.post('/business/meeting/chat/process',params)
} 

// 获取历史对话
export const conversationChatList = (params) => {
	return request.get('/business/conversationChat/list',params)
}

