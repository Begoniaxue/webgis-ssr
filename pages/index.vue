<template>
  <div class="dashboard-page">
    <div class="dashboard-header">
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索设备名称、地址..."
          prefix-icon="el-icon-search"
          clearable
          @keyup.enter="handleSearch"
          @clear="handleSearchClear"
        >
          <el-button slot="append" icon="el-icon-search" @click="handleSearch">搜索</el-button>
        </el-input>
      </div>

      <div class="status-filter">
        <el-button
          v-for="status in statusOptions"
          :key="status.value"
          :type="currentStatus === status.value ? 'primary' : 'default'"
          size="small"
          @click="filterByStatus(status.value)"
        >
          {{ status.label }} ({{ getStatusCount(status.value) }})
        </el-button>
      </div>
    </div>

    <div class="stats-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card total">
            <div class="stat-icon">
              <i class="el-icon-cpu"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ totalCount }}</div>
              <div class="stat-label">设备总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card online">
            <div class="stat-icon">
              <i class="el-icon-circle-check"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ onlineCount }}</div>
              <div class="stat-label">在线设备</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card warning">
            <div class="stat-icon">
              <i class="el-icon-warning"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warningCount }}</div>
              <div class="stat-label">告警设备</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card offline">
            <div class="stat-icon">
              <i class="el-icon-circle-close"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ offlineCount }}</div>
              <div class="stat-label">离线设备</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="map-area">
      <client-only>
        <MapContainer
          ref="mapRef"
          :markers="filteredMarkers"
          :center="mapCenter"
          :zoom="mapZoom"
          @marker-click="handleMarkerClick"
          @map-click="handleMapClick"
          @polygon-draw="handlePolygonDraw"
          @polygon-clear="handlePolygonClear"
          @fullscreen-toggle="handleFullscreen"
        />
        <div slot="placeholder" class="map-loading">
          <i class="el-icon-loading"></i>
          <span>地图加载中...</span>
        </div>
      </client-only>
    </div>

    <div v-if="searchResults.length > 0" class="search-results-panel">
      <div class="panel-header">
        <span>搜索结果 ({{ searchResults.length }})</span>
        <i class="el-icon-close close-btn" @click="searchResults = []"></i>
      </div>
      <div class="panel-body">
        <div
          v-for="item in searchResults"
          :key="item.id"
          class="result-item pointer"
          @click="locateToMarker(item)"
        >
          <div class="item-title">{{ item.name }}</div>
          <div class="item-desc">{{ item.address }}</div>
          <el-tag :type="getStatusType(item.status)" size="mini">{{ item.statusText }}</el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardPage',
  data() {
    return {
      searchKeyword: '',
      currentStatus: '',
      mapCenter: [116.397428, 39.90923],
      mapZoom: 12,
      searchResults: [],
      statusOptions: [
        { label: '全部', value: '' },
        { label: '在线', value: 'online' },
        { label: '告警', value: 'warning' },
        { label: '离线', value: 'offline' },
        { label: '故障', value: 'error' }
      ]
    }
  },
  computed: {
    markers() {
      return this.$store.state.map.markers
    },
    filteredMarkers() {
      let result = [...this.markers]
      if (this.currentStatus) {
        result = result.filter(m => m.status === this.currentStatus)
      }
      return result
    },
    totalCount() {
      return this.markers.length
    },
    onlineCount() {
      return this.markers.filter(m => m.status === 'online').length
    },
    warningCount() {
      return this.markers.filter(m => m.status === 'warning' || m.status === 'error').length
    },
    offlineCount() {
      return this.markers.filter(m => m.status === 'offline').length
    }
  },
  async asyncData({ store }) {
    try {
      await store.dispatch('map/fetchMarkers')
    } catch (error) {
      console.error('加载点位数据失败:', error)
    }
  },
  methods: {
    getStatusCount(status) {
      if (!status) return this.totalCount
      return this.markers.filter(m => m.status === status).length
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
    filterByStatus(status) {
      this.currentStatus = this.currentStatus === status ? '' : status
    },
    async handleSearch() {
      if (!this.searchKeyword.trim()) {
        this.searchResults = []
        return
      }
      try {
        this.searchResults = await this.$api.map.search(this.searchKeyword)
      } catch (error) {
        console.error('搜索失败:', error)
      }
    },
    handleSearchClear() {
      this.searchResults = []
    },
    locateToMarker(device) {
      this.$refs.mapRef.panTo(device.lng, device.lat)
      this.searchResults = []
    },
    handleMarkerClick(device) {
      console.log('点位点击:', device)
    },
    handleMapClick(position) {
      console.log('地图点击:', position)
    },
    handlePolygonDraw(coordinates) {
      console.log('区域圈选:', coordinates)
      this.$message.success(`已圈选区域，包含 ${coordinates.length} 个坐标点`)
    },
    handlePolygonClear() {
      console.log('清除圈选')
    },
    handleFullscreen(isFullscreen) {
      console.log('全屏状态:', isFullscreen)
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 16px;
}

.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;

  .search-box {
    width: 400px;
  }

  .status-filter {
    display: flex;
    gap: 8px;
  }
}

.stats-cards {
  flex-shrink: 0;

  .stat-card {
    display: flex;
    align-items: center;
    padding: 16px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      font-size: 24px;
      color: #fff;

      i {
        font-size: 24px;
      }
    }

    &.total .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.online .stat-icon {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    &.warning .stat-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    &.offline .stat-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    .stat-info {
      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
      }

      .stat-label {
        font-size: 13px;
        color: #909399;
      }
    }
  }
}

.map-area {
  flex: 1;
  min-height: 0;
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.search-results-panel {
  position: absolute;
  top: 200px;
  right: 80px;
  width: 300px;
  max-height: 400px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  display: flex;
  flex-direction: column;

  .panel-header {
    padding: 12px 16px;
    font-weight: 600;
    border-bottom: 1px solid #ebeef5;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .close-btn {
      cursor: pointer;
      color: #909399;

      &:hover {
        color: #409EFF;
      }
    }
  }

  .panel-body {
    flex: 1;
    overflow-y: auto;
    padding: 8px;

    .result-item {
      padding: 12px;
      border-radius: 4px;

      &:hover {
        background: #f5f7fa;
      }

      .item-title {
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }

      .item-desc {
        font-size: 12px;
        color: #909399;
        margin-bottom: 8px;
      }
    }
  }
}

.map-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #909399;
  font-size: 14px;

  i {
    margin-right: 8px;
    font-size: 20px;
  }
}
</style>
