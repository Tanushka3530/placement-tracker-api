import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD
  ? 'https://placement-tracker-api-production.up.railway.app/api'
  : 'http://localhost:8080/api'),
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000
})

// Attach JWT token to API requests.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')

    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Handle API response errors consistently.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('token')

      // Clear an invalid or expired session.
      if (token) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        // Avoid redirecting repeatedly if already on login.
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }
    }

    return Promise.reject(error)
  }
)

export default api
