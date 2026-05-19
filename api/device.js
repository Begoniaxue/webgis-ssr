export default function ({ $axios }) {
  return {
    getList(params) {
      return $axios.$get('/device/list', { params })
    },

    getDetail(id) {
      return $axios.$get(`/device/detail/${id}`)
    },

    create(data) {
      return $axios.$post('/device/create', data)
    },

    update(id, data) {
      return $axios.$put(`/device/update/${id}`, data)
    },

    delete(id) {
      return $axios.$delete(`/device/delete/${id}`)
    }
  }
}
