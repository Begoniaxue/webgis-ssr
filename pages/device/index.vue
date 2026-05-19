<template>
  <div class="device-list-page">
    <div class="page-header">
      <h2 class="page-title">设备管理</h2>
      <el-button type="primary" icon="el-icon-plus">新增设备</el-button>
    </div>

    <div class="filter-bar">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="设备名称/地址"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filterForm.type" placeholder="全部类型" clearable style="width: 150px">
            <el-option
              v-for="type in deviceTypes"
              :key="type.code"
              :label="type.name"
              :value="type.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="告警" value="warning" />
            <el-option label="故障" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="content-wrapper">
      <div class="table-area">
        <el-table
          v-loading="loading"
          :data="tableData"
          border
          stripe
          style="width: 100%"
          @row-click="handleRowClick"
        >
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="name" label="设备名称" min-width="150" show-overflow-tooltip />
          <el-table-column prop="type" label="设备类型" width="120" />
          <el-table-column prop="address" label="安装地址" min-width="200" show-overflow-tooltip />
          <el-table-column label="状态" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="getStatusType(scope.row.status)" size="mini">
                {{ scope.row.statusText }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lng" label="经度" width="120" align="center">
            <template slot-scope="scope">{{ scope.row.lng.toFixed(6) }}</template>
          </el-table-column>
          <el-table-column prop="lat" label="纬度" width="120" align="center">
            <template slot-scope="scope">{{ scope.row.lat.toFixed(6) }}</template>
          </el-table-column>
          <el-table-column prop="lastUpdate" label="更新时间" width="160" />
          <el-table-column label="操作" width="180" fixed="right" align="center">
            <template slot-scope="scope">
              <el-button size="mini" type="primary" icon="el-icon-location" @click.stop="locateOnMap(scope.row)">
                定位
              </el-button>
              <el-button size="mini" type="text" icon="el-icon-edit">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="danger">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-wrapper">
          <el-pagination
            background
            :current-page.sync="pagination.page"
            :page-size.sync="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handlePageChange"
            @size-change="handleSizeChange"
          />
        </div>
      </div>

      <div class="map-preview" v-show="selectedDevice">
        <div class="preview-header">
          <span>设备定位</span>
          <i class="el-icon-close close-btn" @click="selectedDevice = null"></i>
        </div>
        <div class="preview-body">
          <client-only>
            <MapContainer
              ref="mapPreviewRef"
              :markers="selectedDevice ? [selectedDevice] : []"
              :center="selectedDevice ? [selectedDevice.lng, selectedDevice.lat] : [116.397428, 39.90923]"
              :zoom="16"
            />
            <div slot="placeholder" class="map-loading">
              <i class="el-icon-loading"></i>
              <span>地图加载中...</span>
            </div>
          </client-only>
        </div>
        <div class="preview-footer">
          <el-button type="primary" size="small" @click="goToDetail">查看详情</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeviceListPage',
  data() {
    return {
      filterForm: {
        keyword: '',
        type: '',
        status: ''
      },
      tableData: [],
      loading: false,
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      selectedDevice: null,
      deviceTypes: [
        { code: 'type_1', name: '监控摄像头' },
        { code: 'type_2', name: '路灯控制' },
        { code: 'type_3', name: '环境监测' },
        { code: 'type_4', name: '交通信号' },
        { code: 'type_5', name: '消防设施' },
        { code: 'type_6', name: '充电桩' }
      ]
    }
  },
  async asyncData({ store }) {
    try {
      await store.dispatch('device/fetchList', { page: 1, pageSize: 10 })
    } catch (error) {
      console.error('加载设备列表失败:', error)
    }
  },
  computed: {
    listData() {
      return this.$store.state.device.list
    }
  },
  watch: {
    listData: {
      handler(val) {
        this.tableData = val
      },
      immediate: true
    },
    '$store.state.device.pagination': {
      handler(val) {
        this.pagination = { ...val }
      },
      immediate: true
    },
    '$store.state.device.loading': {
      handler(val) {
        this.loading = val
      },
      immediate: true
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
    async handleSearch() {
      this.pagination.page = 1
      await this.fetchData()
    },
    async handleReset() {
      this.filterForm = {
        keyword: '',
        type: '',
        status: ''
      }
      this.pagination.page = 1
      await this.fetchData()
    },
    async handlePageChange(page) {
      this.pagination.page = page
      await this.fetchData()
    },
    async handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.page = 1
      await this.fetchData()
    },
    async fetchData() {
      const params = {
        page: this.pagination.page,
        pageSize: this.pagination.pageSize,
        ...this.filterForm
      }
      await this.$store.dispatch('device/fetchList', params)
    },
    handleRowClick(row) {
      this.selectedDevice = row
      this.$nextTick(() => {
        if (this.$refs.mapPreviewRef) {
          this.$refs.mapPreviewRef.panTo(row.lng, row.lat)
        }
      })
    },
    locateOnMap(row) {
      this.selectedDevice = row
      this.$nextTick(() => {
        if (this.$refs.mapPreviewRef) {
          this.$refs.mapPreviewRef.panTo(row.lng, row.lat)
        }
      })
    },
    goToDetail() {
      if (this.selectedDevice) {
        this.$router.push(`/device/${this.selectedDevice.id}`)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.device-list-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 16px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;

  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
  }
}

.filter-bar {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;

  .filter-form {
    margin: 0;
  }
}

.content-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 16px;

  .table-area {
    flex: 1;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .pagination-wrapper {
      padding: 16px;
      display: flex;
      justify-content: flex-end;
      border-top: 1px solid #ebeef5;
      flex-shrink: 0;
    }
  }

  .map-preview {
    width: 400px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .preview-header {
      padding: 12px 16px;
      font-weight: 600;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;

      .close-btn {
        cursor: pointer;
        color: #909399;

        &:hover {
          color: #409EFF;
        }
      }
    }

    .preview-body {
      flex: 1;
      min-height: 0;
      position: relative;
    }

    .preview-footer {
      padding: 12px 16px;
      border-top: 1px solid #ebeef5;
      text-align: right;
      flex-shrink: 0;
    }
  }
}

.danger {
  color: #F56C6C !important;
}
</style>
