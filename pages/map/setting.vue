<template>
  <div class="map-setting-page">
    <div class="page-header">
      <h2 class="page-title">地图设置</h2>
      <el-button type="primary" icon="el-icon-check" @click="saveSettings">保存设置</el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="setting-card">
          <div slot="header" class="card-header">
            <span>地图服务配置</span>
          </div>
          <el-form :model="mapServiceForm" label-width="100px">
            <el-form-item label="地图提供商">
              <el-select v-model="mapServiceForm.provider" style="width: 100%">
                <el-option label="高德地图" value="amap" />
                <el-option label="天地图" value="tianditu" />
                <el-option label="Leaflet" value="leaflet" />
              </el-select>
            </el-form-item>
            <el-form-item label="API密钥">
              <el-input
                v-model="mapServiceForm.apiKey"
                type="password"
                show-password
                placeholder="请输入地图API密钥"
              />
            </el-form-item>
            <el-form-item label="安全密钥">
              <el-input
                v-model="mapServiceForm.securityJsCode"
                type="password"
                show-password
                placeholder="请输入安全密钥(可选)"
              />
            </el-form-item>
            <el-form-item label="默认中心点">
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-input v-model="mapServiceForm.defaultLng" placeholder="经度" />
                </el-col>
                <el-col :span="12">
                  <el-input v-model="mapServiceForm.defaultLat" placeholder="纬度" />
                </el-col>
              </el-row>
            </el-form-item>
            <el-form-item label="默认缩放">
              <el-slider
                v-model="mapServiceForm.defaultZoom"
                :min="3"
                :max="20"
                show-stops
              />
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="setting-card">
          <div slot="header" class="card-header">
            <span>图层配置</span>
          </div>
          <div class="layer-config">
            <div class="layer-group-title">底图图层</div>
            <el-table :data="baseLayers" border size="small">
              <el-table-column prop="name" label="图层名称" />
              <el-table-column prop="type" label="类型" width="100" />
              <el-table-column label="默认显示" width="100" align="center">
                <template slot-scope="scope">
                  <el-switch
                    v-model="scope.row.defaultVisible"
                    :disabled="scope.row.id === 'standard'"
                  />
                </template>
              </el-table-column>
            </el-table>

            <div class="layer-group-title">叠加图层</div>
            <el-table :data="overlayLayers" border size="small">
              <el-table-column prop="name" label="图层名称" />
              <el-table-column prop="type" label="类型" width="100" />
              <el-table-column label="默认显示" width="100" align="center">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.defaultVisible" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="setting-card">
          <div slot="header" class="card-header">
            <span>点位样式配置</span>
          </div>
          <div class="marker-style-config">
            <div v-for="status in statusStyles" :key="status.value" class="style-item">
              <div class="style-preview" :style="{ background: status.color }"></div>
              <div class="style-info">
                <div class="style-name">{{ status.label }}</div>
                <el-color-picker v-model="status.color" size="small" />
              </div>
              <el-input-number
                v-model="status.size"
                :min="16"
                :max="48"
                size="small"
                class="size-input"
              />
            </div>
          </div>
        </el-card>

        <el-card class="setting-card">
          <div slot="header" class="card-header">
            <span>弹窗配置</span>
          </div>
          <el-form :model="popupForm" label-width="100px">
            <el-form-item label="显示字段">
              <el-checkbox-group v-model="popupForm.showFields">
                <el-checkbox label="name">设备名称</el-checkbox>
                <el-checkbox label="type">设备类型</el-checkbox>
                <el-checkbox label="address">安装地址</el-checkbox>
                <el-checkbox label="status">运行状态</el-checkbox>
                <el-checkbox label="lastUpdate">更新时间</el-checkbox>
                <el-checkbox label="manufacturer">生产厂商</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="弹窗宽度">
              <el-input-number v-model="popupForm.width" :min="200" :max="500" />
              <span class="unit">px</span>
            </el-form-item>
            <el-form-item label="显示操作按钮">
              <el-switch v-model="popupForm.showActions" />
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="setting-card">
          <div slot="header" class="card-header">
            <span>交互配置</span>
          </div>
          <el-form :model="interactionForm" label-width="120px">
            <el-form-item label="启用拖拽">
              <el-switch v-model="interactionForm.dragEnable" />
            </el-form-item>
            <el-form-item label="启用缩放">
              <el-switch v-model="interactionForm.zoomEnable" />
            </el-form-item>
            <el-form-item label="启用双击缩放">
              <el-switch v-model="interactionForm.doubleClickZoom" />
            </el-form-item>
            <el-form-item label="启用滚轮缩放">
              <el-switch v-model="interactionForm.scrollWheel" />
            </el-form-item>
            <el-form-item label="显示比例尺">
              <el-switch v-model="interactionForm.showScale" />
            </el-form-item>
            <el-form-item label="显示鹰眼">
              <el-switch v-model="interactionForm.showOverview" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'MapSettingPage',
  data() {
    return {
      mapServiceForm: {
        provider: 'amap',
        apiKey: 'YOUR_AMAP_KEY_HERE',
        securityJsCode: '',
        defaultLng: '116.397428',
        defaultLat: '39.90923',
        defaultZoom: 12
      },
      baseLayers: [
        { id: 'standard', name: '标准地图', type: 'standard', defaultVisible: true },
        { id: 'satellite', name: '卫星地图', type: 'satellite', defaultVisible: false },
        { id: 'roadnet', name: '路网图', type: 'roadnet', defaultVisible: false }
      ],
      overlayLayers: [
        { id: 'marker', name: '点位标注', type: 'marker', defaultVisible: true },
        { id: 'traffic', name: '交通图层', type: 'traffic', defaultVisible: false },
        { id: 'heatmap', name: '热力图', type: 'heatmap', defaultVisible: false }
      ],
      statusStyles: [
        { value: 'online', label: '在线设备', color: '#67C23A', size: 24 },
        { value: 'offline', label: '离线设备', color: '#909399', size: 24 },
        { value: 'warning', label: '告警设备', color: '#E6A23C', size: 24 },
        { value: 'error', label: '故障设备', color: '#F56C6C', size: 24 }
      ],
      popupForm: {
        showFields: ['name', 'type', 'address', 'status', 'lastUpdate'],
        width: 240,
        showActions: true
      },
      interactionForm: {
        dragEnable: true,
        zoomEnable: true,
        doubleClickZoom: true,
        scrollWheel: true,
        showScale: true,
        showOverview: false
      }
    }
  },
  methods: {
    saveSettings() {
      const settings = {
        mapService: this.mapServiceForm,
        baseLayers: this.baseLayers,
        overlayLayers: this.overlayLayers,
        statusStyles: this.statusStyles,
        popup: this.popupForm,
        interaction: this.interactionForm
      }
      localStorage.setItem('mapSettings', JSON.stringify(settings))
      this.$message.success('设置保存成功')
    }
  },
  mounted() {
    const saved = localStorage.getItem('mapSettings')
    if (saved) {
      try {
        const settings = JSON.parse(saved)
        Object.assign(this.mapServiceForm, settings.mapService)
        Object.assign(this.popupForm, settings.popup)
        Object.assign(this.interactionForm, settings.interaction)
      } catch (e) {
        console.error('加载设置失败:', e)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.map-setting-page {
  padding: 16px;
  overflow: auto;
  height: 100%;

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    .page-title {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
  }

  .setting-card {
    margin-bottom: 16px;

    .card-header {
      font-weight: 600;
    }
  }

  .layer-config {
    .layer-group-title {
      font-weight: 500;
      color: #606266;
      margin: 12px 0 8px 0;
      font-size: 13px;
    }
  }

  .marker-style-config {
    .style-item {
      display: flex;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #ebeef5;

      &:last-child {
        border-bottom: none;
      }

      .style-preview {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        margin-right: 12px;
      }

      .style-info {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;

        .style-name {
          min-width: 80px;
        }
      }

      .size-input {
        width: 100px;
      }
    }
  }

  .unit {
    margin-left: 8px;
    color: #909399;
  }
}
</style>
