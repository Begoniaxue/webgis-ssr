<template>
  <div class="test-page">
    <h1>Test Page</h1>
    <p>This is a test page to verify Nuxt SSR is working.</p>
    <p>Markers count: {{ markers.length }}</p>
  </div>
</template>

<script>
export default {
  name: 'TestPage',
  async asyncData({ store }) {
    try {
      await store.dispatch('map/fetchMarkers')
      return { success: true }
    } catch (error) {
      console.error('Test error:', error)
      return { success: false, error: error.message }
    }
  },
  computed: {
    markers() {
      return this.$store.state.map.markers
    }
  }
}
</script>

<style scoped>
.test-page {
  padding: 40px;
}
</style>
