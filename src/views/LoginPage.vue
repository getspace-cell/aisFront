<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.ts'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = ref({
  login: '',
  password: '',
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''

  try {
    await authStore.login(form.value)

    // Редирект после логина
    const redirect = route.query.redirect as string
    if (redirect) {
      router.push(redirect)
    } else if (authStore.isHR) {
      router.push({ name: 'dashboard' })
    } else if (authStore.isCandidate){
      router.push({ name: 'cdashboard' })
    } else {
      router.push('/')
    }
  } catch (err: any) {
    error.value = err.response?.data?.detail || 'Ошибка входа. Проверьте логин и пароль'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
    <div class="max-w-md w-full">
      <!-- Logo -->
      <div class="text-center mb-8">
        <router-link to="/" class="inline-flex items-center gap-2 mb-4">
          <div
            class="w-12 h-12 bg-linear-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <span class="text-white font-bold text-xl">S</span>
          </div>
          <span class="text-3xl font-bold bg-linear-to-br from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Simple HR
          </span>
        </router-link>
        <h1 class="text-2xl font-bold text-gray-800 mt-6">Вход в систему</h1>
        <p class="text-gray-600 mt-2">Введите свои данные для входа</p>
      </div>

      <!-- Login Form -->
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Error Message -->
          <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {{ error }}
          </div>

          <!-- Login Field -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Логин
            </label>
            <input v-model="form.login" type="text" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Введите логин" />
          </div>

          <!-- Password Field -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Пароль
            </label>
            <input v-model="form.password" type="password" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Введите пароль" />
          </div>

          <!-- Submit Button -->
          <button type="submit" :disabled="loading"
            class="w-full py-3 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed">
            <span v-if="loading">Вход...</span>
            <span v-else>Войти</span>
          </button>
        </form>

        <!-- Register Link -->
        <div class="mt-6 text-center">
          <p class="text-gray-600">
            Вы HR-менеджер?
            <router-link to="/register" class="text-blue-600 hover:text-blue-700 font-medium">
              Зарегистрируйтесь
            </router-link>
          </p>
        </div>
      </div>

      <!-- Back to Home -->
      <div class="mt-6 text-center">
        <router-link to="/" class="text-gray-600 hover:text-gray-800 text-sm">
          ← Вернуться на главную
        </router-link>
      </div>
    </div>
  </div>
</template>