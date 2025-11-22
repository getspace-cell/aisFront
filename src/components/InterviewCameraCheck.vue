<script setup lang="ts">
import { ref } from 'vue'
import type { VacancyWithQuestions } from '@/types'

interface Props {
  vacancy: VacancyWithQuestions
  questions: string[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  startInterview: [stream: MediaStream]
}>()

const videoPreview = ref<HTMLVideoElement>()
const cameraStarted = ref(false)
const startingCamera = ref(false)
const mediaStream = ref<MediaStream | null>(null)

const startCamera = async () => {
  startingCamera.value = true
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: true
    })

    mediaStream.value = stream

    if (videoPreview.value) {
      videoPreview.value.srcObject = stream
    }

    cameraStarted.value = true
  } catch (error) {
    console.error('Failed to access camera:', error)
    alert(
      'Не удалось получить доступ к камере и микрофону. Пожалуйста, разрешите доступ в настройках браузера.'
    )
  } finally {
    startingCamera.value = false
  }
}

const toggleCamera = () => {
  if (mediaStream.value) {
    mediaStream.value.getTracks().forEach(track => track.stop())
    mediaStream.value = null
    cameraStarted.value = false
    if (videoPreview.value) {
      videoPreview.value.srcObject = null
    }
  }
}

const startInterview = () => {
  if (cameraStarted.value && mediaStream.value) {
    emit('startInterview', mediaStream.value)
  }
}

</script>

<template>
  <div class="min-h-screen flex justify-center items-center p-6">
    <div class="flex flex-col gap-6 max-w-3xl w-full mx-auto">
      <!-- Header -->
      <div class="items-start gap-1.5">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">{{ vacancy.position_title }}</h2>
        <p class="text-gray-600">{{ vacancy.job_description }}</p>
      </div>

      <div class="bg-white border border-gray-300 rounded-xl p-6 space-y-6">
        <!-- Title -->
        <div class="items-start gap-1.5 border-b pb-4">
          <h4 class="text-xl font-semibold text-gray-800">Проверка камеры и микрофона</h4>
          <p class="text-gray-500 text-sm">
            Для прохождения собеседования необходимо включить камеру и микрофон
          </p>
        </div>

        <!-- Video Preview -->
        <div class="flex flex-col gap-4">
          <div class="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video ref="videoPreview" autoplay muted playsinline class="w-full h-full object-cover"></video>

            <!-- Camera Off Overlay -->
            <div v-if="!cameraStarted" class="absolute inset-0 flex items-center justify-center bg-black">
              <div class="text-center text-white space-y-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                  class="mx-auto opacity-50">
                  <path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" />
                  <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
                  <path d="m2 2 20 20" />
                </svg>
                <p class="text-lg">Камера выключена</p>
              </div>
            </div>
          </div>

          <!-- Camera/Mic Controls -->
          <div class="flex items-center justify-center gap-4">
            <!-- Camera Button -->
            <button v-if="cameraStarted" @click="toggleCamera"
              class="h-10 border border-green-300 bg-green-50 text-green-700 rounded-md gap-2 px-4 py-2 inline-flex items-center justify-center text-sm font-medium transition-all hover:bg-green-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
                <rect x="2" y="6" width="14" height="12" rx="2" />
              </svg>
              <span>Камера включена</span>
            </button>
            <button v-else @click="startCamera" :disabled="startingCamera"
              class="h-10 border border-red-300 bg-red-50 text-red-700 rounded-md gap-2 px-4 py-2 inline-flex items-center justify-center text-sm font-medium transition-all hover:bg-red-100 disabled:opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" />
                <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
                <path d="m2 2 20 20" />
              </svg>
              <span>{{ startingCamera ? 'Подключение...' : 'Камера выключена' }}</span>
            </button>

            <!-- Microphone Status (always on with camera) -->
            <div v-if="cameraStarted"
              class="h-10 border border-green-300 bg-green-50 text-green-700 rounded-md gap-2 px-4 py-2 inline-flex items-center justify-center text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 19v3" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <rect x="9" y="2" width="6" height="13" rx="3" />
              </svg>
              <span>Микрофон включен</span>
            </div>
            <div v-else
              class="h-10 border border-red-300 bg-red-50 text-red-700 rounded-md gap-2 px-4 py-2 inline-flex items-center justify-center text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 19v3" />
                <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
                <path d="M16.95 16.95A7 7 0 0 1 5 12v-2" />
                <path d="M18.89 13.23A7 7 0 0 0 19 12v-2" />
                <path d="m2 2 20 20" />
                <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
              </svg>
              <span>Микрофон выключен</span>
            </div>
          </div>

          <!-- Warning Alert -->
          <div class="flex flex-col bg-orange-50 border border-orange-200 rounded-lg items-start gap-3 p-4">
            <div class="flex flex-row gap-3 items-start">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="text-orange-600 mt-0.5 shrink-0">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
              <div>
                <h3 class="text-orange-900 font-semibold mb-1">
                  Требуется доступ к камере и микрофону
                </h3>
                <p class="text-sm text-orange-800">
                  Для прохождения собеседования необходимо включить камеру и микрофон.
                  Интервью записывается с начала до конца для последующего анализа.
                </p>
              </div>
            </div>
          </div>

          <!-- Info Alert -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 class="text-blue-900 font-semibold mb-3">Информация о собеседовании:</h3>
            <ol class="text-sm text-blue-800 space-y-2 list-decimal list-inside">
              <li>Собеседование состоит из {{ props.questions.length }} вопросов</li>
              <li>Видео будет записываться на протяжении всего интервью</li>
              <li>Вы можете переключаться между вопросами</li>
              <li>Вы можете отвечать голосом или в текстовом формате</li>
              <li>После завершения вы получите результаты оценки</li>
            </ol>
          </div>
        </div>

        <!-- Start Button -->
        <div class="flex justify-end pt-4 border-t">
          <button @click="startInterview" :disabled="!cameraStarted"
            class="h-12 rounded-lg px-6 bg-linear-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg transition-all flex flex-row items-center gap-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
            <span>Начать собеседование</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
