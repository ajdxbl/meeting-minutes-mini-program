import request from './request'
import env from '../env'

export const delOss = (params) => {
	return request.delete(`/resource/oss/${params}`)
}

// 提交反馈
export const upOpinion = (params) => {
	return request.post('/business/feedback',params)
}

export const getMembershipStatus = () => {
	return request.get('/api/membership/status')
}

export const getMembershipCards = () => {
	return request.get('/api/membership/cards')
}

export const createMembershipOrder = (cardConfigId) => {
	return request.post('/api/membership/order/create', {
		cardConfigId
	})
}