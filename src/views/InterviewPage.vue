<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { vacancyApi } from '@/services/api'
import type { VacancyWithQuestions } from '@/types'
import CameraCheckComponent from '@/components/InterviewCameraCheck.vue'
import InterviewProcessComponent from '@/components/InterviewProcessComponent.vue'

const router = useRouter()
const route = useRoute()

const vacancyId = ref(Number(route.params.vacancyId))
const vacancy = ref<VacancyWithQuestions | null>(null)
const questions = ref<string[]>([])
const loading = ref(true)
const error = ref('')

const interviewStarted = ref(false)
const mediaStream = ref<MediaStream | null>(null)

const handleStartInterview = (stream: MediaStream) => {
  console.log('Interview started with stream:', stream)
  console.log('Stream active:', stream.active)
  console.log('Video tracks:', stream.getVideoTracks())

  mediaStream.value = stream
  interviewStarted.value = true
}

const handleInterviewCompleted = () => {
  // Можно перенаправить пользователя или показать сообщение
  router.push('/')
}

onMounted(async () => {
  loading.value = true
  error.value = ''

  try {
    const { data } = await vacancyApi.getInterviewQuestions(vacancyId.value)
    vacancy.value = data
    questions.value = data.questions || []

    if (questions.value.length === 0) {
      error.value = 'Для этой вакансии не определены вопросы для интервью'
    }
  } catch (err: any) {
    console.error('Failed to load interview:', err)
    error.value = err.response?.data?.detail || 'Не удалось загрузить данные интервью'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="flex justify-center items-center min-h-screen">
      <div class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
        <h2 class="text-xl font-bold text-red-800 mb-2">Ошибка загрузки</h2>
        <p class="text-red-600">{{ error }}</p>
        <button @click="router.push('/')" class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Вернуться на главную
        </button>
      </div>
    </div>

    <!-- Camera Check Component -->
    <CameraCheckComponent v-else-if="!interviewStarted && vacancy" :vacancy="vacancy" :questions="questions"
      @start-interview="handleStartInterview" />

    <!-- Interview Process Component -->
    <InterviewProcessComponent v-else-if="interviewStarted && vacancy" :vacancy="vacancy" :questions="questions"
      :media-stream="mediaStream!" @interview-completed="handleInterviewCompleted" />
  </div>
</template>
