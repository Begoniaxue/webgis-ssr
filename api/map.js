export default function ({ $axios }) {
  return {
    getMarkers(params) {
      return $axios.$get('/map/markers', { params })
    },

    getLayers() {
      return $axios.$get('/map/layers')
    },

    search(keyword) {
      return $axios.$get('/map/search', { params: { keyword } })
    },

    reverseGeocode(lng, lat) {
      return $axios.$get('/map/reverse', { params: { lng, lat } })
    }
  }
}
