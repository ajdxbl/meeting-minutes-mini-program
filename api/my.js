import request from './request'
import env from '../env'

// 获取思维导图
export const delOss = (params) => {
	return request.delete(`/resource/oss/${params}`)
}

// 提交反馈
export const upOpinion = (params) => {
	return request.post('/business/feedback',params)
}