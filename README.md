# WebGIS SSR 项目

基于 Nuxt2 + Vue2 + Element UI + 高德地图的 SSR 地图大屏系统。

## 技术栈

- **框架**: Nuxt.js 2 (SSR 服务端渲染)
- **UI**: Element UI 2.x
- **地图**: 高德地图 JS API 2.0
- **请求**: @nuxtjs/axios + @nuxtjs/proxy
- **状态管理**: Vuex 3.x
- **样式**: SCSS

## 功能特性

### 首页大屏 (`/`)
- GIS 地图点位展示
- 区域圈选功能
- 图层切换（标准地图、卫星图、路网图）
- 点位标注图层控制
- 设备状态筛选（全部、在线、告警、离线、故障）
- 设备搜索与定位
- 地图缩放、拖拽、全屏
- 点位弹窗信息展示
- 地图点击获取经纬度及地址
- 统计卡片展示（设备总数、在线、告警、离线）

### 设备列表 (`/device`)
- 设备列表展示
- 多条件筛选（关键词、类型、状态）
- 分页功能
- 行点击预览地图定位
- 快捷操作（定位、编辑、删除）

### 设备详情 (`/device/:id`)
- 设备基本信息展示
- 位置信息展示
- 地图定位
- 运行数据统计

### 地图设置 (`/map/setting`)
- 地图服务配置（高德地图/天地图/Leaflet）
- API 密钥配置
- 图层配置
- 点位样式配置
- 弹窗配置
- 交互配置

## 项目结构

```
webgis-ssr/
├── api/                    # API 接口封装
│   ├── index.js           # API 入口
│   ├── device.js          # 设备相关接口
│   └── map.js             # 地图相关接口
├── assets/                 # 静态资源
│   └── css/
│       ├── global.scss    # 全局样式
│       └── variables.scss # SCSS 变量
├── components/             # 组件
│   └── MapContainer.vue   # 地图容器组件
├── layouts/                # 布局
│   └── default.vue        # 默认布局（左侧菜单+右侧内容）
├── mock/                   # Mock 数据
│   └── data.js            # Mock 数据生成
├── pages/                  # 页面
│   ├── index.vue          # 首页（地图大屏）
│   ├── device/
│   │   ├── index.vue      # 设备列表
│   │   └── _id.vue        # 设备详情
│   └── map/
│       └── setting.vue    # 地图设置
├── plugins/                # 插件
│   ├── amap.js            # 高德地图加载器
│   ├── axios.js           # Axios 拦截器
│   └── element-ui.js      # Element UI 注册
├── server/                 # Mock 服务
│   └── index.js           # Express Mock 服务器
├── store/                  # Vuex 状态管理
│   ├── index.js           # 根 Store
│   ├── device.js          # 设备模块
│   └── map.js             # 地图模块
├── nuxt.config.js         # Nuxt 配置
├── package.json           # 项目依赖
└── README.md              # 项目说明
```

## 快速开始

### 1. 安装依赖

```bash
# 安装前端依赖
npm install

# 安装 Mock 服务依赖（如需要使用内置 Mock API）
npm install express body-parser cors --save-dev
```

### 2. 配置高德地图密钥

在 `nuxt.config.js` 中配置高德地图 API 密钥：

```javascript
script: [
  {
    src: 'https://webapi.amap.com/maps?v=2.0&key=YOUR_AMAP_KEY_HERE',
    defer: true,
    ssr: false
  }
]
```

将 `YOUR_AMAP_KEY_HERE` 替换为您的高德地图密钥。

> 高德地图密钥申请地址: https://console.amap.com/dev/key/app

### 3. 启动 Mock 服务（可选）

项目提供了基于 Express 的 Mock API 服务，用于演示：

```bash
npm run mock
```

Mock 服务将在 http://localhost:3001 启动。

### 4. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动。

### 5. 构建与部署

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 生成静态站点（SPA 模式）
npm run generate
```

## API 代理配置

项目使用 `@nuxtjs/proxy` 进行跨域代理，配置位于 `nuxt.config.js`：

```javascript
proxy: {
  '/api/': {
    target: 'http://localhost:3001',
    pathRewrite: { '^/api/': '' },
    changeOrigin: true
  }
}
```

所有 `/api/*` 请求将被代理到目标服务器。

## API 接口列表

### 地图相关

| 接口 | 方法 | 描述 |
|------|------|------|
| `/map/markers` | GET | 获取地图点位列表 |
| `/map/layers` | GET | 获取图层配置 |
| `/map/search` | GET | 搜索点位 |
| `/map/reverse` | GET | 逆地理编码 |

### 设备相关

| 接口 | 方法 | 描述 |
|------|------|------|
| `/device/list` | GET | 获取设备列表（分页） |
| `/device/detail/:id` | GET | 获取设备详情 |
| `/device/create` | POST | 创建设备 |
| `/device/update/:id` | PUT | 更新设备 |
| `/device/delete/:id` | DELETE | 删除设备 |

## 地图组件使用

```vue
<template>
  <MapContainer
    :markers="markers"
    :center="[116.397428, 39.90923]"
    :zoom="12"
    @marker-click="handleMarkerClick"
    @map-click="handleMapClick"
  />
</template>

<script>
export default {
  data() {
    return {
      markers: []
    }
  },
  async asyncData({ store }) {
    await store.dispatch('map/fetchMarkers')
  },
  computed: {
    markers() {
      return this.$store.state.map.markers
    }
  },
  methods: {
    handleMarkerClick(device) {
      console.log('点位点击:', device)
    },
    handleMapClick(position) {
      console.log('地图点击:', position)
    }
  }
}
</script>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| markers | Array | [] | 点位数据数组 |
| center | Array | [116.397428, 39.90923] | 地图中心点 |
| zoom | Number | 12 | 缩放级别 |

### Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| marker-click | device | 点位点击事件 |
| map-click | position | 地图点击事件 |
| polygon-draw | coordinates | 区域圈选完成事件 |
| polygon-clear | - | 清除圈选事件 |
| fullscreen-toggle | isFullscreen | 全屏切换事件 |

### Methods

| 方法名 | 参数 | 说明 |
|--------|------|------|
| panTo | lng, lat | 平移到指定位置 |
| addMarker | device | 动态添加点位 |

## 状态管理

### Map 模块

```javascript
// State
state: {
  markers: [],           // 点位列表
  selectedMarker: null,  // 当前选中点位
  currentLayer: 'standard',  // 当前底图
  visibleLayers: ['standard', 'marker'],  // 可见图层
  mapCenter: [lng, lat],  // 地图中心
  mapZoom: 12,            // 缩放级别
  isFullscreen: false,    // 全屏状态
  searchKeyword: '',      // 搜索关键词
  selectedArea: null      // 选中区域
}

// Actions
dispatch('map/fetchMarkers', params)  // 获取点位
dispatch('map/setCurrentLayer', layerId)  // 设置底图
dispatch('map/toggleLayer', layerId)  // 切换图层显示
```

### Device 模块

```javascript
// State
state: {
  list: [],        // 设备列表
  detail: null,    // 设备详情
  loading: false,  // 加载状态
  pagination: {    // 分页信息
    page: 1,
    pageSize: 10,
    total: 0
  }
}

// Actions
dispatch('device/fetchList', params)     // 获取设备列表
dispatch('device/fetchDetail', id)       // 获取设备详情
dispatch('device/clearDetail')           // 清除详情
```

## 常见问题

### 1. 地图加载失败？

- 检查高德地图密钥是否正确配置
- 检查网络是否能访问高德地图服务
- 确认密钥是否已启用 Web 端（JS API）服务

### 2. 如何切换到 Leaflet 或天地图？

在 `MapContainer.vue` 组件中替换地图初始化代码，并在 `nuxt.config.js` 中引入对应的地图库。

### 3. SSR 模式下地图如何处理？

地图相关代码已通过 `ssr: false` 配置和 `client-only` 模式处理，仅在客户端渲染。

### 4. 如何连接真实后端？

修改 `nuxt.config.js` 中的 `proxy` 配置，将 `target` 指向真实后端地址。

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## License

MIT
