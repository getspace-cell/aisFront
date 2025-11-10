<!-- src/components/AuthPage.vue -->
<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-gray-800">Simple HR</h1>
        <p class="text-gray-600 mt-2">Система автоматизированного рекрутинга</p>
      </div>

      <div class="flex mb-6 bg-gray-100 rounded-lg p-1">
        <button @click="isLogin = true" :class="[
          'flex-1 py-2 rounded-md transition-all',
          isLogin ? 'bg-white shadow-sm' : 'text-gray-600'
        ]">
          Вход
        </button>
        <button @click="isLogin = false" :class="[
          'flex-1 py-2 rounded-md transition-all',
          !isLogin ? 'bg-white shadow-sm' : 'text-gray-600'
        ]">
          Регистрация
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Логин
          </label>
          <input v-model="formData.login" type="text" required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Введите логин" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Пароль
          </label>
          <input v-model="formData.password" type="password" required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Введите пароль" />
        </div>

        <template v-if="!isLogin">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input v-model="formData.email" type="email" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="email@example.com" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Полное имя
            </label>
            <input v-model="formData.full_name" type="text" required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Иван Иванов" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Роль
            </label>
            <select v-model="formData.role"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
              <option value="HR">HR</option>
              <option value="Кандидат">Кандидат</option>
            </select>
          </div>
        </template>

        <div v-if="authStore.error" class="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {{ authStore.error }}
        </div>

        <button type="submit" :disabled="authStore.isLoading"
          class="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium">
          <span v-if="authStore.isLoading">Загрузка...</span>
          <span v-else>{{ isLogin ? 'Войти' : 'Зарегистрироваться' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';
import type { RegisterData, LoginCredentials } from '@/types';

const authStore = useAuthStore();
const isLogin = ref(true);

const formData = ref<RegisterData>({
  login: '',
  password: '',
  email: '',
  full_name: '',
  role: UserRole.HR
});

const handleSubmit = async () => {
  if (isLogin.value) {
    const credentials: LoginCredentials = {
      login: formData.value.login,
      password: formData.value.password
    };
    await authStore.login(credentials);
  } else {
    await authStore.register(formData.value);
  }
};
</script>