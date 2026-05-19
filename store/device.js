export const state = () => ({
  list: [],
  detail: null,
  loading: false,
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0
  }
})

export const mutations = {
  SET_LIST(state, list) {
    state.list = list
  },
  SET_DETAIL(state, detail) {
    state.detail = detail
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_PAGINATION(state, pagination) {
    state.pagination = { ...state.pagination, ...pagination }
  }
}

export const actions = {
  async fetchList({ commit }, params = {}) {
    commit('SET_LOADING', true)
    try {
      const data = await this.$api.device.getList(params)
      commit('SET_LIST', data.list || data || [])
      commit('SET_PAGINATION', {
        total: data.total || (data || []).length
      })
      return data
    } catch (error) {
      console.error('获取设备列表失败:', error)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  async fetchDetail({ commit }, id) {
    commit('SET_LOADING', true)
    try {
      const data = await this.$api.device.getDetail(id)
      commit('SET_DETAIL', data)
      return data
    } catch (error) {
      console.error('获取设备详情失败:', error)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  clearDetail({ commit }) {
    commit('SET_DETAIL', null)
  }
}

export const getters = {
  list: state => state.list,
  detail: state => state.detail,
  loading: state => state.loading,
  pagination: state => state.pagination
}
