export default {
  mode: 'universal',

  target: 'server',

  head: {
    title: 'WebGIS 地图大屏系统',
    htmlAttrs: {
      lang: 'zh'
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: 'Nuxt2 SSR WebGIS 地图系统' },
      { name: 'format-detection', content: 'telephone=no' }
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
    ],
    script: [
      {
        src: 'https://webapi.amap.com/maps?v=2.0&key=e2274e221161fcbb598c74fd86c17ef8',
        defer: true,
        ssr: false
      }
    ]
  },

  css: [
    'element-ui/lib/theme-chalk/index.css',
    '~/assets/css/global.scss'
  ],

  plugins: [
    '~/plugins/element-ui',
    '~/api/index',
    '~/plugins/axios',
    { src: '~/plugins/amap', ssr: false }
  ],

  components: true,

  modules: [
    '@nuxtjs/axios',
    '@nuxtjs/proxy'
  ],

  axios: {
    proxy: true,
    prefix: '/api',
    credentials: true
  },

  proxy: {
    '/api/': {
      target: 'http://localhost:3001',
      pathRewrite: { '^/api/': '' },
      changeOrigin: true
    }
  },

  build: {
    transpile: [/^element-ui/],
    extractCSS: true,
    optimization: {
      splitChunks: {
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendor',
            chunks: 'all'
          }
        }
      }
    }
  },

  server: {
    port: 3000,
    host: '0.0.0.0'
  },

  router: {
    middleware: []
  },

  loading: { color: '#409EFF' }
}
