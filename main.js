import App from './App'
import { createPinia } from 'pinia'
import uviewPlus from '@/uni_modules/uview-plus'
// 跳转页面
import mixins from './mixins/index.js'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(uviewPlus)
  app.use(mixins)
  return {
    app,
	pinia
  }
}
// #endif

// #ifdef MP-WEIXIN
if (typeof document === 'undefined') {
  global.document = {
    documentElement: { style: {} },
    createElement: () => ({ addEventListener: () => {} })
  }
}
// #endif