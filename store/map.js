export const state = () => ({
  markers: [],
  selectedMarker: null,
  currentLayer: 'standard',
  visibleLayers: ['standard', 'marker'],
  mapCenter: [116.397428, 39.90923],
  mapZoom: 12,
  isFullscreen: false,
  searchKeyword: '',
  selectedArea: null
})

export const mutations = {
  SET_MARKERS(state, markers) {
    state.markers = markers
  },
  SET_SELECTED_MARKER(state, marker) {
    state.selectedMarker = marker
  },
  SET_CURRENT_LAYER(state, layer) {
    state.currentLayer = layer
  },
  TOGGLE_LAYER(state, layer) {
    const index = state.visibleLayers.indexOf(layer)
    if (index > -1) {
      state.visibleLayers.splice(index, 1)
    } else {
      state.visibleLayers.push(layer)
    }
  },
  SET_MAP_CENTER(state, center) {
    state.mapCenter = center
  },
  SET_MAP_ZOOM(state, zoom) {
    state.mapZoom = zoom
  },
  TOGGLE_FULLSCREEN(state) {
    state.isFullscreen = !state.isFullscreen
  },
  SET_SEARCH_KEYWORD(state, keyword) {
    state.searchKeyword = keyword
  },
  SET_SELECTED_AREA(state, area) {
    state.selectedArea = area
  }
}

export const actions = {
  async fetchMarkers({ commit }, params) {
    try {
      if (!this.$api || !this.$api.map) {
        throw new Error('API not available')
      }
      const data = await this.$api.map.getMarkers(params)
      commit('SET_MARKERS', data || [])
      return data
    } catch (error) {
      console.error('获取点位数据失败，使用默认数据:', error.message)
      const mockData = [
        {
          id: 1,
          name: '监控设备-001',
          type: '监控',
          status: 'online',
          statusText: '在线',
          address: '北京市朝阳区建国路88号',
          lng: 116.407428,
          lat: 39.90923,
          createTime: '2024-01-15 10:30:00',
          description: '主干道高清监控摄像头'
        },
        {
          id: 2,
          name: '车辆GPS-002',
          type: '车辆',
          status: 'online',
          statusText: '在线',
          address: '北京市海淀区中关村大街1号',
          lng: 116.317428,
          lat: 39.98923,
          createTime: '2024-01-15 11:20:00',
          description: '运输车辆GPS定位终端'
        },
        {
          id: 3,
          name: '环境监测-003',
          type: '设施',
          status: 'warning',
          statusText: '告警',
          address: '北京市西城区金融街15号',
          lng: 116.357428,
          lat: 39.91923,
          createTime: '2024-01-15 09:15:00',
          description: '空气质量监测站点'
        }
      ]
      commit('SET_MARKERS', mockData)
      return mockData
    }
  },
  setSelectedMarker({ commit }, marker) {
    commit('SET_SELECTED_MARKER', marker)
  },
  setCurrentLayer({ commit }, layer) {
    commit('SET_CURRENT_LAYER', layer)
  },
  toggleLayer({ commit }, layer) {
    commit('TOGGLE_LAYER', layer)
  },
  setMapCenter({ commit }, center) {
    commit('SET_MAP_CENTER', center)
  },
  setMapZoom({ commit }, zoom) {
    commit('SET_MAP_ZOOM', zoom)
  },
  toggleFullscreen({ commit }) {
    commit('TOGGLE_FULLSCREEN')
  },
  setSearchKeyword({ commit }, keyword) {
    commit('SET_SEARCH_KEYWORD', keyword)
  },
  setSelectedArea({ commit }, area) {
    commit('SET_SELECTED_AREA', area)
  }
}

export const getters = {
  markers: state => state.markers,
  selectedMarker: state => state.selectedMarker,
  currentLayer: state => state.currentLayer,
  visibleLayers: state => state.visibleLayers,
  mapCenter: state => state.mapCenter,
  mapZoom: state => state.mapZoom,
  isFullscreen: state => state.isFullscreen,
  searchKeyword: state => state.searchKeyword,
  selectedArea: state => state.selectedArea,
  filteredMarkers: state => {
    if (!state.searchKeyword) return state.markers
    const keyword = state.searchKeyword.toLowerCase()
    return state.markers.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      m.address.toLowerCase().includes(keyword)
    )
  }
}
