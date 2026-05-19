<template>
  <div class="app-container">
    <div class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="logo">
        <i class="el-icon-map-location"></i>
        <span v-show="!sidebarCollapsed">WebGIS 系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        :collapse-transition="false"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/">
          <i class="el-icon-monitor"></i>
          <span slot="title">地图大屏</span>
        </el-menu-item>
        <el-menu-item index="/device">
          <i class="el-icon-notebook-2"></i>
          <span slot="title">设备列表</span>
        </el-menu-item>
        <el-menu-item index="/map/setting">
          <i class="el-icon-setting"></i>
          <span slot="title">地图设置</span>
        </el-menu-item>
      </el-menu>
    </div>

    <div class="main-container">
      <header class="header">
        <div class="header-left">
          <i class="el-icon-s-fold toggle-btn" @click="toggleSidebar"></i>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ pageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <div class="user-info">
            <el-avatar :size="32" icon="el-icon-user-solid"></el-avatar>
            <span class="username">管理员</span>
          </div>
        </div>
      </header>

      <main class="main-content">
        <Nuxt />
      </main>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DefaultLayout',
  computed: {
    sidebarCollapsed() {
      return this.$store.state.sidebarCollapsed
    },
    activeMenu() {
      const route = this.$route.path
      if (route.startsWith('/device/')) return '/device'
      if (route.startsWith('/map/')) return '/map/setting'
      return route
    },
    pageTitle() {
      const titles = {
        '/': '地图大屏',
        '/device': '设备列表',
        '/device/_id': '设备详情',
        '/map/setting': '地图设置'
      }
      return titles[this.$route.name] || titles[this.$route.path] || ''
    }
  },
  methods: {
    toggleSidebar() {
      this.$store.dispatch('toggleSidebar')
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #001529;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;

  &.collapsed {
    width: 64px;
  }

  .logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    i {
      font-size: 24px;
      color: #409EFF;
      margin-right: 8px;
    }
  }

  &__menu {
    border-right: none;
    flex: 1;
  }
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;

  .header-left {
    display: flex;
    align-items: center;

    .toggle-btn {
      font-size: 20px;
      cursor: pointer;
      color: #606266;
      margin-right: 16px;

      &:hover {
        color: #409EFF;
      }
    }
  }

  .header-right {
    .user-info {
      display: flex;
      align-items: center;

      .username {
        color: #606266;
        margin-left: 8px;
      }
    }
  }
}

.main-content {
  flex: 1;
  overflow: auto;
  background: #f5f7fa;
}
</style>
