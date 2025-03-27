// import ajax from 'uni-ajax'
import env from '../env'
import uniAjax from 'uni-ajax';
import { useAuthStore } from '../store/index';

const instance = uniAjax.create({
  baseURL: env.baseURL,
  timeout: 50000
});

// 请求拦截器
instance.interceptors.request.use(
  config => {
    const authStore = useAuthStore();
    const token = authStore.token;
    if (token) {
      // 在请求头中添加 token
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    console.log(11111111111111111111);
    const authStore = useAuthStore();
    if (error.response && error.response.status === 401) {
      // 处理未授权错误，例如跳转到登录页
      authStore.logout();
      uni.showToast({
        title: '登录已过期，请重新登录',
        icon: 'none'
      });
      // 这里可以添加跳转到登录页的逻辑
    }
    console.error('响应拦截器错误:', error);
    return Promise.reject(error);
  }
);

export default instance;
