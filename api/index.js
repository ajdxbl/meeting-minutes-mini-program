import request from './request'

// 查询测试单表列表
export const listChatConfig = (params) => {
	return request.get('/business/chatConfig/list',params)
}

// 发送信息
export const sendMessageContent = (params) => {
	return request.post('/business/contract/analysis',params)
} 

// 发送信息
export const listAiTask = (params) => {
	return request.get('/business/aiTask/list',params)
}

// 获取详情
export const getAiTask = (params) => {
	return request.get(`/business/aiTask/${params}`)
}

// 获取思维导图
export const getMindMap = (params) => {
	return request.get(`/business/meeting/generateMindMap?id=${params}`)
}

// 删除任务
export const delAiTask = (params) => {
  return request.delete(`/business/aiTask/${params}`)
}

// 删除任务录音
export const delAiTaskAudio = (taskId) => {
	return request.delete(`/business/aiTask/audio/${taskId}`)
}

// 重命名任务
export const updateAiTask = (params) => {
  return request.put('/business/aiTask',params)
}

// 重命名任务
export const cancelAiTask = (params) => {
  return request.put(`/business/aiTask/cancel/${params}`)
}

// 获取会议音频分段列表
export const getmeetingSegment = (params) => {
	return request.get(`/business/meetingSegment/list`,params)
}

// 修改会议音频分段列表
export const putmeetingSegment = (params) => {
	return request.put(`/business/meetingSegment/list`,params)
}

// 获取会议音频分段详细信息
export const getmeetingSegmentDetail = (params) => {
	return request.get(`/business/meetingSegment/${params}`)
}

// 新增会议音频分段
export const createMeetingSegment = (params) => {
	return request.post('/business/meetingSegment', params)
}

// 获取会议附件列表
export const listMeetingFile = (params) => {
	return request.get('/business/meetingFile/list', params)
}

// 删除会议附件（支持多个，fileIds 逗号分隔）
export const deleteMeetingFile = (fileIds) => {
	return request.delete(`/business/meetingFile/${fileIds}`)
}

// 检查每日上传次数限制
export const checkDailyUploadLimit = () => {
	return request.get('/business/meeting/checkDailyUploadLimit')
}

// 公告列表
export const listSystemNotice = (params) => {
	return request.get('/system/notice/list', params)
}