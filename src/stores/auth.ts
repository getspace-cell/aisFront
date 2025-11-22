// src/stores/auth.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginRequest, RegisterRequest } from '@/types'
import { authApi } from '@/services/api'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('access_token'))
  const isAuthenticated = computed(() => !!token.value)
  const isHR = computed(() => user.value?.role === 'HR')
  const isCandidate = computed(() => user.value?.role === 'Кандидат')

  const login = async (credentials: LoginRequest) => {
    try {
      const { data } = await authApi.login(credentials)
      token.value = data.access_token
      localStorage.setItem('access_token', data.access_token)
      await fetchProfile()
      return data
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  const register = async (userData: RegisterRequest) => {
    try {
      const { data } = await authApi.register(userData)
      token.value = data.access_token
      localStorage.setItem('access_token', data.access_token)
      await fetchProfile()
      return data
    } catch (error) {
      console.error('Registration failed:', error)
      throw error
    }
  }

  const fetchProfile = async () => {
    try {
      const { data } = await authApi.getProfile()
      user.value = data
    } catch (error) {
      console.error('Failed to fetch profile:', error)
      logout()
      throw error
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('access_token')
    router.push('/')
  }

  const initAuth = async () => {
    if (token.value) {
      try {
        await fetchProfile()
      } catch {
        logout()
      }
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    isHR,
    isCandidate,
    login,
    register,
    logout,
    fetchProfile,
    initAuth,
  }
})