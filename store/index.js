export const state = () => ({
  sidebarCollapsed: false,
  currentRoute: '/'
})

export const mutations = {
  TOGGLE_SIDEBAR(state) {
    state.sidebarCollapsed = !state.sidebarCollapsed
  },
  SET_CURRENT_ROUTE(state, route) {
    state.currentRoute = route
  }
}

export const actions = {
  toggleSidebar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  setCurrentRoute({ commit }, route) {
    commit('SET_CURRENT_ROUTE', route)
  }
}

export const getters = {
  sidebarCollapsed: state => state.sidebarCollapsed,
  currentRoute: state => state.currentRoute
}
