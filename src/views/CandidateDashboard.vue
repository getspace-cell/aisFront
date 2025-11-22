<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { interviewApi } from '@/services/api'
import { ref, onMounted } from 'vue';
import { type InterviewStage1 } from '@/types/index'
import { useRouter } from 'vue-router'


const router = useRouter()
const authStore = useAuthStore()
const interviews = ref<InterviewStage1[]>([])
const loading = ref(true)
const error = ref('')


const fetchInterviews = async () => {
  try {
    const res = await interviewApi.getMy()
    interviews.value = res.data
  } catch (e) {
    console.error('Ошибка при получении интервью', e)
  }
}

const goToInterview = (id: number) => {
  router.push(`/interview/${id}`)
}

onMounted(fetchInterviews)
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
  <div class="px-20 py-5">
    <div class="size-100">
      <div v-if="interviews.length === 0" class="text-center py-8 text-gray-500">
        У вас пока нет запланированных собеседований
      </div>

      <div v-else>
        <div v-for="i in interviews" :key="i.interview1_id"
          class="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition flex flex-col gap-2">
          <!-- Дата собеседования -->
          <div class="text-sm text-gray-500">
            Дата:
            <span class="font-medium text-gray-800">
              {{ i.interview_date ? new Date(i.interview_date).toLocaleString() : 'Не назначена' }}
            </span>
          </div>

          <!-- Статус (если нужно) -->
          <div class="text-sm text-gray-500">
            Статус:
            <span class="font-medium text-gray-800">
              {{ i.soft_skills_score !== null ? 'Оценено' : 'Ожидает оценки' }}
            </span>
          </div>

          <!-- Кнопки действий (например, посмотреть детали) -->
          <div class="flex gap-2 mt-2">
            <button class="px-3 py-1 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition text-sm"
              @click="goToInterview(i.vacancy_id)">
              Подробнее
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

</template>