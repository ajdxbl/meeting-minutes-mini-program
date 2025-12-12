/**
 * 团队相关工具函数
 */

/**
 * 获取当前选中的团队ID
 * @returns {Number|null} 团队ID，null表示个人空间
 */
export function getCurrentTeamId() {
	return uni.getStorageSync('myTeams').teamId || null
}

/**
 * 设置当前团队ID
 * @param {Number|null} team - 团队ID，null表示个人空间
 */
export function setCurrentTeamId(team) {
	if (team === null) {
		uni.removeStorageSync('myTeams')
	} else {
		uni.setStorageSync('myTeams', team)
	}
}

/**
 * 清除当前团队ID（切换到个人空间）
 */
export function clearCurrentTeamId() {
	uni.removeStorageSync('myTeams')
}

/**
 * 判断是否在个人空间
 * @returns {Boolean}
 */
export function isPersonalSpace() {
	return getCurrentTeamId() === null
}

/**
 * 判断是否在团队空间
 * @returns {Boolean}
 */
export function isTeamSpace() {
	return getCurrentTeamId() !== null
}
