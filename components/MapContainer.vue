<template>
  <div class="map-wrapper">
    <div ref="mapContainer" class="map-container" :style="{ opacity: isLoading ? 0 : 1 }"></div>
    
    <div v-if="isLoading" class="map-loading-overlay">
      <div class="loading-content">
        <i class="el-icon-loading loading-icon"></i>
        <p class="loading-text">地图加载中...</p>
      </div>
    </div>
    
    <div v-if="loadError" class="map-error-overlay">
      <div class="error-content">
        <i class="el-icon-warning-outline error-icon"></i>
        <p class="error-title">地图加载失败</p>
        <p class="error-message">{{ loadError }}</p>
        <el-button type="primary" size="small" @click="retryLoad">重新加载</el-button>
      </div>
    </div>

    <div class="map-toolbar">
      <el-tooltip content="缩放+" placement="left">
        <button class="tool-btn" @click="zoomIn">
          <i class="el-icon-plus"></i>
        </button>
      </el-tooltip>
      <el-tooltip content="缩放-" placement="left">
        <button class="tool-btn" @click="zoomOut">
          <i class="el-icon-minus"></i>
        </button>
      </el-tooltip>
      <el-tooltip content="定位当前位置" placement="left">
        <button class="tool-btn" @click="locate">
          <i class="el-icon-location"></i>
        </button>
      </el-tooltip>
      <el-tooltip content="区域圈选" placement="left">
        <button class="tool-btn" :class="{ active: isDrawingPolygon }" @click="togglePolygon">
          <i class="el-icon-rank"></i>
        </button>
      </el-tooltip>
      <el-tooltip content="清除圈选" placement="left">
        <button class="tool-btn" @click="clearPolygon">
          <i class="el-icon-delete"></i>
        </button>
      </el-tooltip>
      <el-tooltip :content="isFullscreen ? '退出全屏' : '全屏'" placement="left">
        <button class="tool-btn" @click="toggleFullscreen">
          <i :class="isFullscreen ? 'el-icon-crop' : 'el-icon-full-screen'"></i>
        </button>
      </el-tooltip>
    </div>

    <div class="map-layer-panel">
      <div class="panel-header">图层切换</div>
      <div class="panel-body">
        <div class="layer-group">
          <div class="group-title">底图</div>
          <div
            v-for="layer in baseLayers"
            :key="layer.id"
            class="layer-item"
            :class="{ active: currentLayer === layer.id }"
            @click="switchBaseLayer(layer.id)"
          >
            <span class="layer-name">{{ layer.name }}</span>
          </div>
        </div>
        <div class="layer-group">
          <div class="group-title">叠加层</div>
          <div
            v-for="layer in overlayLayers"
            :key="layer.id"
            class="layer-item"
            @click="toggleOverlay(layer.id)"
          >
            <el-checkbox :checked="visibleLayers.includes(layer.id)" :disabled="true">
              {{ layer.name }}
            </el-checkbox>
          </div>
        </div>
      </div>
    </div>

    <div v-if="popupVisible && popupData" class="map-popup" :style="popupStyle">
      <div class="popup-header">
        <span class="popup-title">{{ popupData.name }}</span>
        <i class="el-icon-close popup-close" @click="closePopup"></i>
      </div>
      <div class="popup-body">
        <div class="info-row">
          <span class="label">类型：</span>
          <span class="value">{{ popupData.type }}</span>
        </div>
        <div class="info-row">
          <span class="label">地址：</span>
          <span class="value">{{ popupData.address }}</span>
        </div>
        <div class="info-row">
          <span class="label">状态：</span>
          <el-tag :type="getStatusType(popupData.status)" size="mini">
            {{ popupData.statusText }}
          </el-tag>
        </div>
        <div class="info-row">
          <span class="label">更新：</span>
          <span class="value">{{ popupData.lastUpdate }}</span>
        </div>
      </div>
      <div class="popup-footer">
        <el-button size="mini" type="primary" @click="goToDetail(popupData.id)">查看详情</el-button>
      </div>
      <div class="popup-arrow"></div>
    </div>

    <div v-if="clickInfo" class="map-click-info" :style="clickInfoStyle">
      <div class="click-info-content">
        <div class="info-title">点击位置</div>
        <div class="info-row">经度：{{ clickInfo.lng.toFixed(6) }}</div>
        <div class="info-row">纬度：{{ clickInfo.lat.toFixed(6) }}</div>
        <div class="info-row">地址：{{ clickInfo.address }}</div>
      </div>
      <i class="el-icon-close close-btn" @click="clickInfo = null"></i>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MapContainer',
  props: {
    markers: {
      type: Array,
      default: () => []
    },
    center: {
      type: Array,
      default: () => [116.397428, 39.90923]
    },
    zoom: {
      type: Number,
      default: 12
    }
  },
  data() {
    return {
      map: null,
      AMap: null,
      markerList: [],
      popupVisible: false,
      popupData: null,
      popupPosition: { x: 0, y: 0 },
      clickInfo: null,
      clickInfoPosition: { x: 0, y: 0 },
      isDrawingPolygon: false,
      polygon: null,
      mouseTool: null,
      currentLayer: 'standard',
      visibleLayers: ['standard', 'marker'],
      baseLayers: [
        { id: 'standard', name: '标准地图' },
        { id: 'satellite', name: '卫星地图' },
        { id: 'roadnet', name: '路网图' }
      ],
      overlayLayers: [
        { id: 'marker', name: '点位标注' },
        { id: 'traffic', name: '交通图层' },
        { id: 'heatmap', name: '热力图' }
      ],
      isFullscreen: false,
      isLoading: true,
      loadError: null
    }
  },
  computed: {
    popupStyle() {
      return {
        left: this.popupPosition.x + 'px',
        top: this.popupPosition.y + 'px'
      }
    },
    clickInfoStyle() {
      return {
        left: this.clickInfoPosition.x + 'px',
        top: this.clickInfoPosition.y + 'px'
      }
    }
  },
  mounted() {
    this.initMap()
  },
  watch: {
    markers: {
      handler(val) {
        if (this.map && this.AMap) {
          this.renderMarkers(val)
        }
      },
      deep: true
    },
    center(val) {
      if (this.map) {
        this.map.setCenter(val)
      }
    },
    zoom(val) {
      if (this.map) {
        this.map.setZoom(val)
      }
    }
  },
  beforeDestroy() {
    if (this.map) {
      this.map.destroy()
    }
  },
  methods: {
    async initMap() {
      this.isLoading = true
      this.loadError = null
      try {
        this.AMap = await this.$amapLoader.load()
        this.map = new this.AMap.Map(this.$refs.mapContainer, {
          center: this.center,
          zoom: this.zoom,
          viewMode: '3D',
          pitch: 0,
          mapStyle: 'amap://styles/normal'
        })

        this.map.on('click', this.handleMapClick)
        this.map.on('moveend', this.handleMapMove)
        this.initMouseTool()
        
        if (this.markers && this.markers.length > 0) {
          this.renderMarkers(this.markers)
        }
        
        this.isLoading = false
      } catch (error) {
        console.error('地图初始化失败:', error)
        this.loadError = error.message
        this.isLoading = false
        this.$message.error('地图加载失败，请检查高德地图密钥配置')
      }
    },
    
    retryLoad() {
      this.initMap()
    },

    initMouseTool() {
      if (!this.AMap) return
      this.mouseTool = new this.AMap.MouseTool(this.map)
      this.mouseTool.on('draw', this.handlePolygonDraw)
    },

    renderMarkers(markers) {
      if (!this.map || !this.AMap) return

      this.markerList.forEach(m => m.setMap(null))
      this.markerList = []

      if (!this.visibleLayers.includes('marker')) return

      markers.forEach(device => {
        const marker = new this.AMap.Marker({
          position: [device.lng, device.lat],
          title: device.name,
          extData: device,
          icon: this.getMarkerIcon(device.status),
          offset: new this.AMap.Pixel(-12, -30)
        })

        marker.on('click', (e) => {
          this.showPopup(device, e)
        })

        marker.setMap(this.map)
        this.markerList.push(marker)
      })
    },

    getMarkerIcon(status) {
      const colors = {
        online: '#67C23A',
        offline: '#909399',
        warning: '#E6A23C',
        error: '#F56C6C'
      }
      const color = colors[status] || '#409EFF'
      const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30" viewBox="0 0 24 30"><path fill="${color}" d="M12 0C5.373 0 0 5.373 0 12c0 9 12 18 12 18s12-9 12-18C24 5.373 18.627 0 12 0zm0 16c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4z"/></svg>`
      const encoded = typeof btoa !== 'undefined' 
        ? btoa(svgContent) 
        : Buffer.from(svgContent).toString('base64')
      return new this.AMap.Icon({
        size: new this.AMap.Size(24, 30),
        image: `data:image/svg+xml;base64,${encoded}`,
        imageSize: new this.AMap.Size(24, 30)
      })
    },

    showPopup(device, event) {
      this.popupData = device
      const pixel = this.map.lngLatToContainer([device.lng, device.lat])
      this.popupPosition = {
        x: pixel.getX() - 120,
        y: pixel.getY() - 180
      }
      this.popupVisible = true
      this.$emit('marker-click', device)
    },

    closePopup() {
      this.popupVisible = false
      this.popupData = null
    },

    async handleMapClick(e) {
      const { lng, lat } = e.lnglat
      this.closePopup()

      try {
        const result = await this.$api.map.reverseGeocode(lng, lat)
        this.clickInfo = {
          lng,
          lat,
          address: result?.address || '未知地址'
        }
        const pixel = this.map.lngLatToContainer([lng, lat])
        this.clickInfoPosition = {
          x: pixel.getX() + 20,
          y: pixel.getY() - 50
        }
      } catch (error) {
        this.clickInfo = { lng, lat, address: '获取地址失败' }
      }

      this.$emit('map-click', { lng, lat })
    },

    handleMapMove() {
      if (this.popupVisible && this.popupData) {
        const pixel = this.map.lngLatToContainer([this.popupData.lng, this.popupData.lat])
        this.popupPosition = {
          x: pixel.getX() - 120,
          y: pixel.getY() - 180
        }
      }
    },

    switchBaseLayer(layerId) {
      this.currentLayer = layerId
      const styles = {
        standard: 'amap://styles/normal',
        satellite: 'amap://styles/satellite',
        roadnet: 'amap://styles/light'
      }
      if (this.map) {
        this.map.setMapStyle(styles[layerId])
      }
      if (layerId === 'satellite' && this.AMap) {
        this.map.setLayers([
          new this.AMap.TileLayer.Satellite(),
          new this.AMap.TileLayer.RoadNet()
        ])
      } else if (this.AMap) {
        this.map.setLayers([new this.AMap.TileLayer()])
      }
    },

    toggleOverlay(layerId) {
      const index = this.visibleLayers.indexOf(layerId)
      if (index > -1) {
        this.visibleLayers.splice(index, 1)
      } else {
        this.visibleLayers.push(layerId)
      }
      if (layerId === 'marker') {
        this.renderMarkers(this.markers)
      }
    },

    zoomIn() {
      if (this.map) this.map.zoomIn()
    },

    zoomOut() {
      if (this.map) this.map.zoomOut()
    },

    locate() {
      if (!this.map || !this.AMap) return
      this.map.setCenter([116.397428, 39.90923])
      this.map.setZoom(12)
    },

    togglePolygon() {
      this.isDrawingPolygon = !this.isDrawingPolygon
      if (this.isDrawingPolygon) {
        this.mouseTool.polygon({
          strokeColor: '#409EFF',
          strokeWeight: 2,
          fillColor: 'rgba(64, 158, 255, 0.2)'
        })
      } else {
        this.mouseTool.close(true)
      }
    },

    handlePolygonDraw(e) {
      this.polygon = e.obj
      this.isDrawingPolygon = false
      const path = this.polygon.getPath()
      const coordinates = path.map(p => [p.lng, p.lat])
      this.$emit('polygon-draw', coordinates)
    },

    clearPolygon() {
      if (this.polygon) {
        this.polygon.setMap(null)
        this.polygon = null
      }
      this.isDrawingPolygon = false
      if (this.mouseTool) {
        this.mouseTool.close(true)
      }
      this.$emit('polygon-clear')
    },

    toggleFullscreen() {
      this.isFullscreen = !this.isFullscreen
      this.$emit('fullscreen-toggle', this.isFullscreen)
    },

    getStatusType(status) {
      const types = {
        online: 'success',
        offline: 'info',
        warning: 'warning',
        error: 'danger'
      }
      return types[status] || 'info'
    },

    goToDetail(id) {
      this.$router.push(`/device/${id}`)
    },

    panTo(lng, lat) {
      if (this.map) {
        this.map.setCenter([lng, lat])
        this.map.setZoom(16)
      }
    },

    addMarker(device) {
      if (!this.map || !this.AMap) return
      const marker = new this.AMap.Marker({
        position: [device.lng, device.lat],
        title: device.name,
        extData: device,
        icon: this.getMarkerIcon(device.status),
        offset: new this.AMap.Pixel(-12, -30)
      })
      marker.on('click', (e) => {
        this.showPopup(device, e)
      })
      marker.setMap(this.map)
      this.markerList.push(marker)
    }
  }
}
</script>

<style lang="scss" scoped>
.map-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  background: #f0f2f5;
}

.map-container {
  width: 100%;
  height: 100%;
}

.map-toolbar {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  z-index: 100;

  .tool-btn + .tool-btn {
    margin-top: 8px;
  }

  .tool-btn {
    width: 36px;
    height: 36px;
    border: none;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    font-size: 16px;
    color: #606266;
    transition: all 0.2s;

    &:hover {
      background: #409EFF;
      color: #fff;
    }

    &.active {
      background: #409EFF;
      color: #fff;
    }
  }
}

.map-layer-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 180px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;

  .panel-header {
    padding: 10px 12px;
    font-weight: 600;
    border-bottom: 1px solid #ebeef5;
    color: #303133;
  }

  .panel-body {
    padding: 8px;

    .layer-group {
      margin-bottom: 8px;

      &:last-child {
        margin-bottom: 0;
      }

      .group-title {
        font-size: 12px;
        color: #909399;
        padding: 4px 8px;
        margin-bottom: 4px;
      }

      .layer-item {
        padding: 6px 8px;
        border-radius: 2px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &:hover {
          background: #ecf5ff;
        }

        &.active {
          background: #409EFF;
          color: #fff;

          .layer-name {
            color: #fff;
          }
        }
      }
    }
  }
}

.map-popup {
  position: absolute;
  width: 240px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 200;

  .popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid #ebeef5;

    .popup-title {
      font-weight: 600;
      color: #303133;
    }

    .popup-close {
      cursor: pointer;
      color: #909399;
      font-size: 16px;

      &:hover {
        color: #409EFF;
      }
    }
  }

  .popup-body {
    padding: 12px;

    .info-row {
      display: flex;
      margin-bottom: 8px;
      font-size: 13px;

      &:last-child {
        margin-bottom: 0;
      }

      .label {
        color: #909399;
        min-width: 50px;
      }

      .value {
        color: #303133;
        flex: 1;
      }
    }
  }

  .popup-footer {
    padding: 8px 12px;
    border-top: 1px solid #ebeef5;
    text-align: right;
  }

  .popup-arrow {
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid #fff;
  }
}

.map-click-info {
  position: absolute;
  width: 220px;
  background: rgba(15, 23, 42, 0.9);
  color: #fff;
  border-radius: 4px;
  padding: 12px;
  z-index: 200;

  .click-info-content {
    .info-title {
      font-weight: 600;
      margin-bottom: 8px;
      font-size: 14px;
    }

    .info-row {
      font-size: 12px;
      margin-bottom: 4px;
      color: #d1d5db;
    }
  }

  .close-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    cursor: pointer;
    opacity: 0.7;

    &:hover {
      opacity: 1;
    }
  }
}

.map-loading-overlay,
.map-error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  z-index: 1000;
}

.loading-content,
.error-content {
  text-align: center;
  padding: 32px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.loading-icon {
  font-size: 32px;
  color: #409EFF;
  margin-bottom: 16px;
}

.loading-text {
  color: #606266;
  font-size: 14px;
  margin: 0;
}

.error-icon {
  font-size: 40px;
  color: #F56C6C;
  margin-bottom: 12px;
}

.error-title {
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.error-message {
  color: #909399;
  font-size: 13px;
  margin: 0 0 16px 0;
  max-width: 300px;
  line-height: 1.5;
}
</style>
