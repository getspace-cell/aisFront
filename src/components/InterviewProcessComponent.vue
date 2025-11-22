<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { vacancyApi } from '@/services/api'
import type { VacancyWithQuestions, InterviewSubmitResponse } from '@/types'

interface Props {
  vacancy: VacancyWithQuestions
  questions: string[]
  mediaStream: MediaStream
}

const props = defineProps<Props>()
const emit = defineEmits<{
  interviewCompleted: []
}>()

const videoPreview = ref<HTMLVideoElement>()
const currentQuestionIndex = ref(0)
const answers = ref<string[]>(new Array(props.questions.length).fill(''))
const submitting = ref(false)
const showSuccessModal = ref(false)
const interviewResult = ref<InterviewSubmitResponse | null>(null)

const mediaRecorder = ref<MediaRecorder | null>(null)
const recordedChunks = ref<Blob[]>([])
const recordingStartTime = ref(0)
const recordingTime = ref('00:00')
const recordingTimer = ref<number>()

const currentQuestion = computed(() => props.questions[currentQuestionIndex.value] || '')
const progress = computed(() => ((currentQuestionIndex.value + 1) / props.questions.length) * 100)

// Проверяем активность стрима
const isStreamActive = computed(() => {
  if (!props.mediaStream) return false
  const videoTracks = props.mediaStream.getVideoTracks()
  return videoTracks.length > 0 && videoTracks[0]?.readyState === 'live'
})

const nextQuestion = () => {
  if (currentQuestionIndex.value < props.questions.length - 1) {
    currentQuestionIndex.value++
  }
}

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

const startRecording = () => {
  const options = { mimeType: 'video/webm;codecs=vp9' }

  if (!MediaRecorder.isTypeSupported(options.mimeType)) {
    options.mimeType = 'video/webm'
  }

  mediaRecorder.value = new MediaRecorder(props.mediaStream, options)

  mediaRecorder.value.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.value.push(event.data)
    }
  }

  mediaRecorder.value.start()
  recordingStartTime.value = Date.now()

  recordingTimer.value = window.setInterval(() => {
    const elapsed = Math.floor((Date.now() - recordingStartTime.value) / 1000)
    const minutes = Math.floor(elapsed / 60)
    const seconds = elapsed % 60
    recordingTime.value = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }, 1000)

}

const stopRecording = (): Promise<Blob> => {
  return new Promise((resolve) => {
    if (mediaRecorder.value && mediaRecorder.value.state !== 'inactive') {
      mediaRecorder.value.onstop = () => {
        const blob = new Blob(recordedChunks.value, { type: 'video/webm' })
        resolve(blob)
      }
      mediaRecorder.value.stop()
    }
  })
}

const confirmSubmit = () => {
  if (!confirm('Вы уверены, что хотите завершить интервью? После отправки изменения будут невозможны.')) {
    return
  }
  submitInterview()
}

const submitInterview = async () => {
  submitting.value = true

  try {
    // Останавливаем запись
    const videoBlob = await stopRecording()

    // Останавливаем таймер
    if (recordingTimer.value) {
      clearInterval(recordingTimer.value)
    }

    // Формируем текстовые ответы
    const textAnswers = props.questions
      .map((q, i) => `${i + 1}. ${q}\nОтвет: ${answers.value[i]}`)
      .join('\n\n')

    // Конвертируем blob в File
    props.mediaStream.getTracks().forEach(track => track.stop())
    const videoFile = new File([videoBlob], 'interview.webm', { type: 'video/webm' })

    // Отправляем на сервер
    const { data } = await vacancyApi.submitInterview(
      props.vacancy.vacancy_id,
      videoFile,
      textAnswers
    )

    interviewResult.value = data
    showSuccessModal.value = true

    // Останавливаем камеру
    props.mediaStream.getTracks().forEach(track => track.stop())
  } catch (error) {
    console.error('Failed to submit interview:', error)
    alert('Ошибка при отправке интервью. Пожалуйста, попробуйте еще раз.')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  console.log('InterviewProcess mounted')
  console.log('MediaStream:', props.mediaStream)
  console.log('Video tracks:', props.mediaStream?.getVideoTracks())
  console.log('Audio tracks:', props.mediaStream?.getAudioTracks())

  // Показываем видео превью
  if (videoPreview.value && props.mediaStream) {
    videoPreview.value.srcObject = props.mediaStream

    // Добавляем обработчики событий для отладки
    videoPreview.value.onloadedmetadata = () => {
      console.log('Video metadata loaded')
      videoPreview.value?.play().catch(err => {
        console.error('Failed to play video:', err)
      })
    }

    videoPreview.value.onplay = () => {
      console.log('Video started playing')
    }

    videoPreview.value.onerror = (err) => {
      console.error('Video error:', err)
    }
  } else {
    console.error('Video preview or media stream not available')
  }

  // Начинаем запись
  startRecording()
})



onUnmounted(() => {
  // Очистка ресурсов
  if (recordingTimer.value) {
    clearInterval(recordingTimer.value)
  }

  if (mediaRecorder.value && mediaRecorder.value.state !== 'inactive') {
    mediaRecorder.value.stop()
  }

  if (!showSuccessModal.value) {
    props.mediaStream.getTracks().forEach(track => track.stop())
  }

})
</script>

<template>
  <div class="w-screen h-screen flex flex-col">
    <!-- Progress Bar -->
    <div class="w-full border-b bg-white shadow-sm">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-700">Прогресс интервью</span>
          <span class="text-sm text-gray-500">
            Вопрос {{ currentQuestionIndex + 1 }} из {{ questions.length }}
          </span>
        </div>
        <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div :style="{ width: `${progress}%` }"
            class="h-full bg-linear-to-r from-blue-500 to-purple-500 transition-all duration-300"></div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-row p-6 gap-6 overflow-hidden">
      <!-- Left Column: Questions & Answers -->
      <div class="w-1/2 flex flex-col gap-4 overflow-y-auto">
        <!-- Question Card -->
        <div class="bg-white border rounded-2xl p-6 shadow-sm">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="text-blue-600">
                <path
                  d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div>
              <span class="text-sm text-gray-500">Вопрос {{ currentQuestionIndex + 1 }}</span>
              <h3 class="text-lg font-semibold text-gray-800">{{ vacancy.position_title }}</h3>
            </div>
          </div>
          <p class="text-xl font-medium text-gray-800">
            {{ currentQuestion }}
          </p>
        </div>

        <!-- Answer Card -->
        <div class="bg-white border rounded-2xl p-6 shadow-sm flex-1 flex flex-col">
          <label class="block text-sm font-medium text-gray-700 mb-3">
            Ваш ответ
            <span class="text-gray-500 font-normal ml-2">
              (вы можете отвечать голосом или текстом)
            </span>
          </label>
          <textarea v-model="answers[currentQuestionIndex]" rows="10"
            class="flex-1 w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
            placeholder="Введите ваш ответ здесь или ответьте голосом в камеру..."></textarea>
        </div>

        <!-- Navigation Buttons -->
        <div class="flex gap-3">
          <button v-if="currentQuestionIndex > 0" @click="previousQuestion"
            class="flex-1 h-12 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Предыдущий вопрос</span>
          </button>

          <button v-if="currentQuestionIndex < questions.length - 1" @click="nextQuestion"
            class="flex-1 h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2">
            <span>Следующий вопрос</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>

          <button v-else @click="confirmSubmit" :disabled="submitting"
            class="flex-1 h-12 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{{ submitting ? 'Отправка...' : 'Завершить собеседование' }}</span>
          </button>
        </div>
      </div>

      <!-- Right Column: Video & Progress -->
      <div class="w-1/2 flex flex-col gap-4">
        <!-- Video Recording Card -->
        <div class="bg-white border rounded-2xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              Запись интервью
            </h3>
            <span class="text-sm font-mono text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
              {{ recordingTime }}
            </span>
          </div>

          <div class="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video ref="videoPreview" autoplay muted playsinline class="w-full h-full object-cover"></video>

            <!-- Debug overlay - показываем если stream не активен -->
            <div v-if="!isStreamActive"
              class="absolute inset-0 flex items-center justify-center bg-red-900 bg-opacity-50">
              <div class="text-center text-white">
                <p class="text-lg">⚠️ Камера не активна</p>
                <p class="text-sm mt-2">Проверьте подключение</p>
              </div>
            </div>
          </div>

          <p class="text-sm text-gray-500 mt-3 text-center">
            Ваше интервью записывается. Камера будет активна до завершения собеседования.
          </p>
        </div>

        <!-- Questions Progress Card -->
        <div class="bg-white border rounded-2xl p-6 shadow-sm flex-1 overflow-y-auto">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">Список вопросов</h3>
          <div class="space-y-2">
            <div v-for="(question, index) in questions" :key="index" @click="currentQuestionIndex = index" :class="{
              'bg-blue-50 border-blue-300': index === currentQuestionIndex,
              'bg-green-50 border-green-300': answers[index] && answers[index].trim(),
              'bg-gray-50 border-gray-200': index !== currentQuestionIndex && (!answers[index] || !answers[index].trim())
            }" class="border rounded-lg px-4 py-3 cursor-pointer hover:shadow-md transition">
              <div class="flex items-center justify-between">
                <span class="font-medium text-gray-700">Вопрос {{ index + 1 }}</span>
                <svg v-if="answers[index] && answers[index].trim()" xmlns="http://www.w3.org/2000/svg" width="20"
                  height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" class="text-green-600">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p class="text-sm text-gray-600 mt-1 line-clamp-1">{{ question }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 class="text-2xl font-bold text-gray-800 mb-4">Интервью завершено!</h2>
        <p class="text-gray-600 mb-6">
          Ваши ответы успешно отправлены. HR-менеджер получит результаты анализа в ближайшее время.
        </p>

        <div v-if="interviewResult" class="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <h3 class="font-semibold text-gray-800 mb-4 text-center">Ваши оценки:</h3>

          <div class="space-y-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm text-gray-600">Soft Skills</span>
                <span class="text-sm font-bold text-blue-600">
                  {{ interviewResult.soft_skills_score }}/100
                </span>
              </div>
              <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div :style="{ width: `${interviewResult.soft_skills_score}%` }"
                  class="h-full bg-linear-to-r from-blue-500 to-blue-600 transition-all duration-500"></div>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm text-gray-600">Confidence Score</span>
                <span class="text-sm font-bold text-purple-600">
                  {{ interviewResult.confidence_score }}/100
                </span>
              </div>
              <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div :style="{ width: `${interviewResult.confidence_score}%` }"
                  class="h-full bg-linear-to-r from-purple-500 to-purple-600 transition-all duration-500"></div>
              </div>
            </div>
          </div>
        </div>

        <button @click="emit('interviewCompleted')"
          class="w-full py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
          Завершить
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>