// src/stores/authStore.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'
import type { User, LoginCredentials, RegisterData } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('access_token'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isHR = computed(() => user.value?.role === 'HR')
  const isCandidate = computed(() => user.value?.role === 'Кандидат')

  async function login(credentials: LoginCredentials) {
    try {
      isLoading.value = true
      error.value = null

      const response = await apiService.login(credentials)
      token.value = response.access_token
      localStorage.setItem('access_token', response.access_token)

      await fetchProfile()
      return true
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка входа'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function register(data: RegisterData) {
    try {
      isLoading.value = true
      error.value = null

      const response = await apiService.register(data)
      token.value = response.access_token
      localStorage.setItem('access_token', response.access_token)

      await fetchProfile()
      return true
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка регистрации'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function fetchProfile() {
    try {
      user.value = await apiService.getProfile()
    } catch (e: any) {
      logout()
      throw e
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('access_token')
  }

  async function initAuth() {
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
    isLoading,
    error,
    isAuthenticated,
    isHR,
    isCandidate,
    login,
    register,
    logout,
    fetchProfile,
    initAuth
  }
})