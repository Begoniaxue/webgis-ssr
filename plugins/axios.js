export default function ({ $axios, redirect, store }) {
  $axios.onRequest(config => {
    return config
  })

  $axios.onResponse(response => {
    return response.data
  })

  $axios.onError(error => {
    const code = parseInt(error.response && error.response.status)
    if (code === 401) {
      redirect('/login')
    }
    return Promise.reject(error)
  })
}
