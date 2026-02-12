/**
 * 团队相关工具函数
 */

/**
 * 获取当前选中的团队ID
 * @returns {Number|null} 团队ID，null表示个人空间
 */
export function getCurrentTeamId() {
	try {
		const v = uni.getStorageSync('myTeams')
		return (v && v.teamId) ? v.teamId : null
	} catch (e) {
		return null
	}
}

export function getCurrentTeamIdAsync() {
	return new Promise((resolve) => {
		uni.getStorage({
			key: 'myTeams',
			success: (res) => {
				const v = res && res.data ? res.data : null
				resolve((v && v.teamId) ? v.teamId : null)
			},
			fail: () => resolve(null)
		})
	})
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

export function setCurrentTeamIdAsync(team) {
	return new Promise((resolve) => {
		if (team === null) {
			uni.removeStorage({
				key: 'myTeams',
				success: () => resolve(true),
				fail: () => resolve(false)
			})
			return
		}
		uni.setStorage({
			key: 'myTeams',
			data: team,
			success: () => resolve(true),
			fail: () => resolve(false)
		})
	})
}

/**
 * 清除当前团队ID（切换到个人空间）
 */
export function clearCurrentTeamId() {
	uni.removeStorageSync('myTeams')
}

export function clearCurrentTeamIdAsync() {
	return new Promise((resolve) => {
		uni.removeStorage({
			key: 'myTeams',
			success: () => resolve(true),
			fail: () => resolve(false)
		})
	})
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
