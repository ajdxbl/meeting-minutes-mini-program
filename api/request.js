// import ajax from 'uni-ajax'
import env from '@/env'
import ajax from 'uni-ajax';
import { useAuthStore } from '@/store/index';
import { errorCode } from '@/utils/errorCode';
import { encryptBase64, encryptWithAes, generateAesKey, decryptWithAes, decryptBase64 } from '@/utils/crypto';
import { encrypt, decrypt } from '@/utils/jsencrypt';
import { removeToken } from '@/utils/auth';

const encryptHeader = 'encrypt-key';
const instance = ajax.create({
  baseURL: env.baseURL,
  header: {
    // Authorization: `Bearer ${store.state.userInfo.token}`,
    post: {
      'Content-Type': 'application/json'
    }
  },
  timeout: 7200000
});

// 请求拦截器
instance.interceptors.request.use(
  config => {
    const authStore = useAuthStore();
    const token = authStore.userInfo.token;
	// 是否需要加密
	const isEncrypt = config.header?.isEncrypt == true;
	if (token) {
		config.header = {
			...config.header,
			'Authorization': `Bearer ${token}`,
			'clientid': env.VITE_APP_CLIENT_ID,
		}
	}
	if (env.VITE_APP_ENCRYPT) {
	  // 当开启参数加密
	  if (isEncrypt && (config.method == 'POST' || config.method == 'PUT')) {
      // 生成一个 AES 密钥
      const aesKey = generateAesKey();
      config.header[encryptHeader] = encrypt(encryptBase64(aesKey));
      config.data = typeof config.data == 'object' ? encryptWithAes(JSON.stringify(config.data), aesKey) : encryptWithAes(config.data, aesKey);
	  }
	}
	// FormData数据去请求头Content-Type
	// if (config.data instanceof FormData) {
	//   delete config.headers['Content-Type'];
	// }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  res => {
	const getCurrentRoute = () => {
		try {
			const pages = getCurrentPages && getCurrentPages()
			const current = pages && pages.length ? pages[pages.length - 1] : null
			return (current && current.route) ? current.route : ''
		} catch (e) {
			return ''
		}
	}
	if (env.VITE_APP_ENCRYPT == 'true') {
		// 加密后的 AES 秘钥
		const keyStr = res.headers[encryptHeader];
		// 加密
		if (keyStr != null && keyStr != '') {
		  const data = res.data;
		  // 请求体 AES 解密
		  const base64Str = decrypt(keyStr);
		  // base64 解码 得到请求头的 AES 秘钥
		  const aesKey = decryptBase64(base64Str.toString());
		  // aesKey 解码 data
		  const decryptData = decryptWithAes(data, aesKey);
		  // 将结果 (得到的是 JSON 字符串) 转为 JSON
		  res.data = JSON.parse(decryptData);
		}
	}
	// 未设置状态码则默认成功状态
	const code = res.data.code || 200;
	// 获取错误信息
	const serverMsg = res.data.msg
	const msg = errorCode[code] || serverMsg || errorCode['default'];

    const data = res.data
    if (data && data.code == 401) {
		const currentRoute = getCurrentRoute()
		const skipAuthRedirect = !!(res && res.config && (
			res.config.skipAuthRedirect === true ||
			(res.config.header && res.config.header.skipAuthRedirect === true)
		))
		const shouldRedirectToLogin = !skipAuthRedirect && currentRoute !== 'pages/home/index'

		// token 过期，清除用户状态
		const authStore = useAuthStore();
		const hadToken = !!(authStore && authStore.userInfo && authStore.userInfo.token)
		authStore.logined = false;
		authStore.userInfo = {};
		authStore.userId = '';
		uni.setStorageSync('isLogined', false);
		uni.removeStorageSync('loginMethod');
		uni.removeStorageSync('loginInfo');
		uni.removeStorageSync('wxBound');
		removeToken();
		
		if (hadToken) {
			uni.showToast({
				icon: 'none',
				title: shouldRedirectToLogin ? '登录已过期，请重新登录' : '登录已过期，可继续体验'
			})
		}
		
		if (shouldRedirectToLogin) {
			// 延迟跳转到登录页
			setTimeout(() => {
				uni.reLaunch({
					url: '/pages/login'
				})
			}, 1500);
		}
      return Promise.reject(new Error('token expired'))
    }
	if (code !== 200 && code !== 201) {
		if (!serverMsg) {
			uni.showToast({
				icon: 'none',
				title: '系统升级中'
			})
		}
		return Promise.reject(new Error(msg))
	}
    return res
  },
  error => {
    uni.showToast({
		icon: 'none',
		title: '系统升级中'
	})
    return Promise.reject(error)
  }
);

export default instance;
