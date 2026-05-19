<template>
  <div class="device-detail-page">
    <div v-loading="loading" class="detail-wrapper">
      <div class="detail-header">
        <el-button icon="el-icon-arrow-left" @click="goBack">返回列表</el-button>
        <h2 class="detail-title">设备详情</h2>
        <div class="header-actions">
          <el-button type="primary" icon="el-icon-edit">编辑</el-button>
          <el-button type="danger" icon="el-icon-delete">删除</el-button>
        </div>
      </div>

      <div class="detail-content" v-if="device">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card class="info-card">
              <div slot="header" class="card-header">
                <span>基本信息</span>
              </div>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="设备名称">
                  {{ device.name }}
                </el-descriptions-item>
                <el-descriptions-item label="设备类型">
                  <el-tag type="primary" size="mini">{{ device.type }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="设备编号">
                  {{ device.model }}
                </el-descriptions-item>
                <el-descriptions-item label="状态">
                  <el-tag :type="getStatusType(device.status)" size="mini">
                    {{ device.statusText }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="生产厂商">
                  {{ device.manufacturer }}
                </el-descriptions-item>
                <el-descriptions-item label="安装时间">
                  {{ device.installTime }}
                </el-descriptions-item>
                <el-descriptions-item label="最后更新">
                  {{ device.lastUpdate }}
                </el-descriptions-item>
                <el-descriptions-item label="设备ID">
                  {{ device.id }}
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card class="info-card">
              <div slot="header" class="card-header">
                <span>位置信息</span>
              </div>
              <el-descriptions :column="1" border>
                <el-descriptions-item label="安装地址">
                  {{ device.address }}
                </el-descriptions-item>
                <el-descriptions-item label="经度">
                  {{ device.lng.toFixed(6) }}
                </el-descriptions-item>
                <el-descriptions-item label="纬度">
                  {{ device.lat.toFixed(6) }}
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card class="info-card">
              <div slot="header" class="card-header">
                <span>设备描述</span>
              </div>
              <p class="description-text">{{ device.description }}</p>
            </el-card>
          </el-col>

          <el-col :span="12">
            <el-card class="map-card">
              <div slot="header" class="card-header">
                <span>地图定位</span>
                <div class="card-actions">
                  <el-button size="mini" type="primary" icon="el-icon-location" @click="locateDevice">
                    定位到设备
                  </el-button>
                </div>
              </div>
              <div class="map-wrapper">
                <client-only>
                  <MapContainer
                    ref="mapDetailRef"
                    :markers="[device]"
                    :center="[device.lng, device.lat]"
                    :zoom="16"
                  />
                  <div slot="placeholder" class="map-loading">
                    <i class="el-icon-loading"></i>
                    <span>地图加载中...</span>
                  </div>
                </client-only>
              </div>
            </el-card>

            <el-card class="info-card">
              <div slot="header" class="card-header">
                <span>运行数据</span>
              </div>
              <el-row :gutter="16">
                <el-col :span="8">
                  <div class="stat-item">
                    <div class="stat-value">{{ uptimeDays }}</div>
                    <div class="stat-label">运行天数</div>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="stat-item">
                    <div class="stat-value">{{ dataCount }}</div>
                    <div class="stat-label">数据上报</div>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="stat-item">
                    <div class="stat-value">{{ alarmCount }}</div>
                    <div class="stat-label">告警次数</div>
                  </div>
                </el-col>
              </el-row>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <el-empty v-else-if="!loading" description="设备不存在或已被删除" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeviceDetailPage',
  data() {
    return {
      loading: false,
      uptimeDays: 128,
      dataCount: 2856,
      alarmCount: 3
    }
  },
  computed: {
    device() {
      return this.$store.state.device.detail
    }
  },
  async asyncData({ store, params }) {
    try {
      await store.dispatch('device/fetchDetail', params.id)
    } catch (error) {
      console.error('加载设备详情失败:', error)
    }
  },
  watch: {
    '$route.params.id': {
      handler(newId) {
        this.$store.dispatch('device/fetchDetail', newId)
      }
    }
  },
  methods: {
    getStatusType(status) {
      const types = {
        online: 'success',
        offline: 'info',
        warning: 'warning',
        error: 'danger'
      }
      return types[status] || 'info'
    },
    goBack() {
      this.$router.push('/device')
    },
    locateDevice() {
      if (this.device && this.$refs.mapDetailRef) {
        this.$refs.mapDetailRef.panTo(this.device.lng, this.device.lat)
      }
    }
  },
  beforeDestroy() {
    this.$store.dispatch('device/clearDetail')
  }
}
</script>

<style lang="scss" scoped>
.device-detail-page {
  height: 100%;
  padding: 16px;
  overflow: auto;

  .detail-wrapper {
    max-width: 1400px;
    margin: 0 auto;
  }

  .detail-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 16px;

    .detail-title {
      flex: 1;
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }
  }

  .detail-content {
    .info-card {
      margin-bottom: 16px;

      .card-header {
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .description-text {
        color: #606266;
        line-height: 1.6;
        margin: 0;
      }
    }

    .map-card {
      height: 500px;
      display: flex;
      flex-direction: column;
      margin-bottom: 16px;

      .card-header {
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .map-wrapper {
        flex: 1;
        min-height: 0;
        position: relative;
        margin: -1px -20px -20px -20px;
      }
    }

    .stat-item {
      text-align: center;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 4px;

      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: #409EFF;
        margin-bottom: 4px;
      }

      .stat-label {
        font-size: 13px;
        color: #909399;
      }
    }
  }
}
</style>
