const tokenKey = 'jyToken';

// 获取 token 的函数
const getToken = () => {
  let token = '';
  try {
    token = uni.getStorageSync(tokenKey);
  } catch (e) {}
  return token;
};

// 保存 token 的函数
const saveToken = (value) => {
  try {
    uni.setStorageSync(tokenKey, value);
    return true;
  } catch (e) {
    return false;
  }
};

// 移除 token 的函数
const removeToken = () => {
  try {
    uni.removeStorageSync(tokenKey);
  } catch (e) {}
};

// 导出函数
export {
  getToken,
  saveToken,
  removeToken
};