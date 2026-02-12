import env from '@/env.js'
const tokenKey = 'jyToken';
// 获取 token 的函数
const getToken = () => {
  let token = '';
  try {
    token = uni.getStorageSync(tokenKey);
  } catch (e) {}
  return token;
};

const getTokenAsync = () => {
  return new Promise((resolve) => {
    uni.getStorage({
      key: tokenKey,
      success: (res) => resolve(res && res.data ? res.data : ''),
      fail: () => resolve('')
    });
  });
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

const saveTokenAsync = (value) => {
  return new Promise((resolve) => {
    uni.setStorage({
      key: tokenKey,
      data: value,
      success: () => resolve(true),
      fail: () => resolve(false)
    });
  });
};

// 移除 token 的函数
const removeToken = () => {
  try {
    uni.removeStorageSync(tokenKey);
  } catch (e) {}
};

const removeTokenAsync = () => {
  return new Promise((resolve) => {
    uni.removeStorage({
      key: tokenKey,
      success: () => resolve(true),
      fail: () => resolve(false)
    });
  });
};

const globalHeaders = () => {
  return {
    Authorization: 'Bearer ' + getToken(),
    clientid: env.VITE_APP_CLIENT_ID
  };
};

// 导出函数
export {
  getToken,
  getTokenAsync,
  saveToken,
  saveTokenAsync,
  removeToken,
  removeTokenAsync,
  globalHeaders
};