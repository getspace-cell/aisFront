<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore()
</script>

<template>
  <header class="bg-white shadow-sm border-b">
    <div class="container mx-auto px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-xl">S</span>
          </div>
          <div>
            <h1 class="text-xl font-bold text-gray-800">Simple HR</h1>
            <p class="text-sm text-gray-600">Dashboard</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="text-sm font-medium text-gray-800">{{ authStore.user?.full_name }}</p>
            <p class="text-xs text-gray-500">{{ authStore.user?.role }}</p>
          </div>
          <button @click="authStore.logout"
            class="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:border-gray-400 transition text-sm font-medium">
            Выйти
          </button>
        </div>
      </div>
    </div>
  </header>
</template>