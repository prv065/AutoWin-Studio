import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('admin_token') || '')
  const username = ref(localStorage.getItem('admin_user') || '')
  const encryptionConfig = ref(null)

  async function loadEncryptionConfig() {
    try {
      const res = await authApi.getEncryptionConfig()
      encryptionConfig.value = res
    } catch (e) {
      console.warn('Failed to load encryption config')
    }
  }

  async function login(credentials) {
    const data = await authApi.login(credentials)
    token.value = data.accessToken || data.token
    username.value = credentials.username
    localStorage.setItem('admin_token', token.value)
    localStorage.setItem('admin_user', credentials.username)
    return data
  }

  function logout() {
    token.value = ''
    username.value = ''
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }

  return { token, username, encryptionConfig, loadEncryptionConfig, login, logout }
})
