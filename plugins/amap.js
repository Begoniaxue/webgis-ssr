import Vue from 'vue'

const AMapLoader = {
  load: function () {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        reject(new Error('高德地图只能在浏览器环境中使用'))
        return
      }

      if (window.AMap) {
        resolve(window.AMap)
        return
      }

      const checkAMap = setInterval(() => {
        if (window.AMap) {
          clearInterval(checkAMap)
          resolve(window.AMap)
        }
      }, 100)

      setTimeout(() => {
        clearInterval(checkAMap)
        if (window.AMap) {
          resolve(window.AMap)
        } else {
          reject(new Error('高德地图加载超时，请检查：1) 网络连接 2) API Key 是否正确 3) 是否在高德控制台启用了 Web端(JS API)服务'))
        }
      }, 30000)
    })
  }
}

Vue.prototype.$amapLoader = AMapLoader

export default (context, inject) => {
  inject('amapLoader', AMapLoader)
}
