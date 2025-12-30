import request from './request'

/**
 * 创建团队
 * @param {Object} data - { teamName, description, avatarUrl }
 */
export function createTeam(data) {
	return request.post('/business/team', data)
}

/**
 * 查询我的团队列表
 * @returns {Promise} 返回三分类结构：personal, ownedTeams, joinedTeams
 */
export function getMyTeams() {
	return request.get('/business/team/myTeams')
}

/**
 * 查询团队详情
 * @param {Number} teamId - 团队ID
 */
export function getTeamDetail(teamId) {
	return request.get(`/business/team/${teamId}`)
}

/**
 * 退出团队
 * @param {Number} teamId - 团队ID
 */
export function leaveTeam(teamId) {
	return request.post(`/business/team/${teamId}/leave`)
}

/**
 * 转让团队所有权
 * @param {Number} teamId - 团队ID
 * @param {Number} newOwnerId - 新所有者用户ID
 */
export function transferTeam(teamId, newOwnerId) {
	return request.post(`/business/team/${teamId}/transfer?newOwnerId=${newOwnerId}`)
}

/**
 * 修改团队信息
 * @param {Object} data - { teamId, teamName, description, avatarUrl }
 */
export function updateTeam(data) {
	return request.put('/business/team', data)
}

/**
 * 解散团队
 * @param {Number} teamId - 团队ID
 */
export function deleteTeam(teamId) {
	return request.delete(`/business/team/${teamId}`)
}

/**
 * 查询团队成员列表
 * @param {Object} params - { teamId, status }
 */
export function getTeamMembers(params) {
	return request.get('/business/teamMember/list', params)
}

/**
 * 修改成员角色
 * @param {Number} memberId - 成员关系ID
 * @param {String} role - 新角色：ADMIN/MEMBER
 */
export function updateMemberRole(memberId, role) {
	return request.put(`/business/teamMember/${memberId}/role?role=${role}`)
}

/**
 * 移除成员
 * @param {Number} memberId - 成员关系ID
 */
export function removeMember(memberId) {
	return request.delete(`/business/teamMember/${memberId}`)
}

/**
 * 生成邀请码
 * @param {Object} data - { teamId, role, expireTime }
 */
export function generateInviteCode(data) {
	return request.post('/business/teamInvitation/generate', data)
}

/**
 * 预览邀请信息
 * @param {String} code - 邀请码
 */
export function previewInvite(code) {
	return request.get(`/business/teamInvitation/preview?code=${code}`)
}

/**
 * 接受邀请加入团队
 * @param {String} inviteCode - 邀请码
 */
export function acceptInvite(inviteCode) {
	return request.post('/business/teamInvitation/accept', { inviteCode })
}

export function rejectInvite(inviteCode) {
	return request.post('/business/teamInvitation/reject', { inviteCode })
}

/**
 * 通过手机号邀请成员
 * @param {Object} data - { teamId, phone, role }
 */
export function inviteByPhone(data) {
	return request.get(`/business/teamInvitation/inviteByPhone?phone=${data.phone}&teamId=${data.teamId}&inviterPhone=${data.inviterPhone}`)
}

/**
 * 获取我的待处理邀请
 */
export function getMyPendingInvites() {
	return request.get('/business/teamInvitation/myPendingInvites')
}

export function listTeamInvitations(params) {
	return request.get('/business/teamInvitation/list', params)
}

export function getInvitationDetail(invitationId,invitedUserId) {
	return request.get(`/business/teamInvitation/${invitationId}?invitedUserId=${invitedUserId}`)
}

export function deleteInvitation(invitationIds) {
	return request.delete(`/business/teamInvitation/${invitationIds}`)
}
