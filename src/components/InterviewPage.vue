<!-- src/components/InterviewPage.vue -->
<template>
  <div class="bg-white rounded-xl shadow-lg p-8">
    <h2 class="text-3xl font-bold text-gray-800 mb-2">{{ vacancy.position_title }}</h2>
    <p class="text-gray-600 mb-6">{{ vacancy.job_description }}</p>

    <!-- Camera Setup -->
    <div v-if="!cameraEnabled" class="mb-8">
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-4">
        <div class="flex items-start gap-3">
          <svg class="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h3 class="font-semibold text-yellow-800 mb-1">Требуется доступ к камере</h3>
            <p class="text-sm text-yellow-700">
              Для прохождения интервью необходимо включить камеру. Ваши ответы будут записаны на видео.
            </p>
          </div>
        </div>
      </div>

      <button @click="enableCamera" :disabled="isEnablingCamera"
        class="w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <span v-if="isEnablingCamera">Включение камеры...</span>
        <span v-else>Включить камеру</span>
      </button>
    </div>

    <!-- Interview Mode -->
    <div v-else>
      <!-- Video Preview -->
      <div class="mb-6">
        <div class="relative bg-gray-900 rounded-lg overflow-hidden">
          <video ref="videoElement" autoplay muted playsinline class="w-full h-64 object-cover"></video>

          <div v-if="isRecording"
            class="absolute top-4 right-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="text-sm font-medium">Запись {{ recordingTime }}с</span>
          </div>
        </div>
      </div>

      <!-- Questions -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-800">
            Вопрос {{ currentQuestionIndex + 1 }} из {{ questions.length }}
          </h3>
          <div class="text-sm text-gray-600">
            {{answers.filter(a => a.trim()).length}} / {{ questions.length }} отвечено
          </div>
        </div>

        <div class="bg-indigo-50 rounded-lg p-6 mb-4">
          <p class="text-lg text-gray-800">{{ questions[currentQuestionIndex] }}</p>
        </div>

        <!-- Answer Input -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Письменный ответ (опционально)
          </label>
          <textarea v-model="answers[currentQuestionIndex]" rows="4"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            placeholder="Введите ваш ответ или используйте голосовой ответ через камеру..."></textarea>
        </div>

        <!-- Recording Controls -->
        <div class="flex gap-3 mb-6">
          <button v-if="!isRecording" @click="startRecording"
            class="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            Начать запись ответа
          </button>
          <button v-else @click="stopRecording"
            class="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
            Остановить запись
          </button>
        </div>

        <!-- Navigation -->
        <div class="flex gap-3">
          <button v-if="currentQuestionIndex > 0" @click="previousQuestion"
            class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            ← Предыдущий
          </button>

          <button v-if="currentQuestionIndex < questions.length - 1" @click="nextQuestion"
            class="flex-1 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            Следующий →
          </button>

          <button v-else @click="submitInterview" :disabled="isSubmitting || !canSubmit"
            class="flex-1 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <span v-if="isSubmitting">Отправка...</span>
            <span v-else>Завершить интервью</span>
          </button>
        </div>
      </div>

      <div v-if="error" class="p-4 bg-red-100 text-red-700 rounded-lg">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { apiService } from '@/services/api';
import type { Vacancy } from '@/types';

const props = defineProps<{
  vacancy: Vacancy;
}>();

const emit = defineEmits<{
  submitted: [];
  cancel: [];
}>();

const videoElement = ref<HTMLVideoElement | null>(null);
const mediaStream = ref<MediaStream | null>(null);
const mediaRecorder = ref<MediaRecorder | null>(null);
const recordedChunks = ref<Blob[]>([]);

const cameraEnabled = ref(false);
const isEnablingCamera = ref(false);
const isRecording = ref(false);
const recordingTime = ref(0);
const recordingInterval = ref<number | null>(null);

const currentQuestionIndex = ref(0);
const answers = ref<string[]>(new Array(props.vacancy.questions?.length || 0).fill(''));
const isSubmitting = ref(false);
const error = ref<string | null>(null);

const questions = computed(() => props.vacancy.questions || []);

const canSubmit = computed(() => {
  return recordedChunks.value.length > 0 || answers.value.some(a => a.trim());
});

const enableCamera = async () => {
  isEnablingCamera.value = true;
  error.value = null;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    mediaStream.value = stream;

    if (videoElement.value) {
      videoElement.value.srcObject = stream;
    }

    cameraEnabled.value = true;
  } catch (err) {
    error.value = 'Не удалось получить доступ к камере. Проверьте разрешения браузера.';
    console.error('Camera error:', err);
  } finally {
    isEnablingCamera.value = false;
  }
};

const startRecording = () => {
  if (!mediaStream.value) return;

  recordedChunks.value = [];

  const options = { mimeType: 'video/webm;codecs=vp9' };
  try {
    mediaRecorder.value = new MediaRecorder(mediaStream.value, options);
  } catch {
    mediaRecorder.value = new MediaRecorder(mediaStream.value);
  }

  mediaRecorder.value.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.value.push(event.data);
    }
  };

  mediaRecorder.value.start();
  isRecording.value = true;
  recordingTime.value = 0;

  recordingInterval.value = window.setInterval(() => {
    recordingTime.value++;
  }, 1000);
};

const stopRecording = () => {
  if (mediaRecorder.value && isRecording.value) {
    mediaRecorder.value.stop();
    isRecording.value = false;

    if (recordingInterval.value) {
      clearInterval(recordingInterval.value);
      recordingInterval.value = null;
    }
  }
};

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++;
  }
};

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--;
  }
};

const submitInterview = async () => {
  if (!canSubmit.value) {
    error.value = 'Пожалуйста, ответьте хотя бы на один вопрос';
    return;
  }

  isSubmitting.value = true;
  error.value = null;

  try {
    // Create video blob
    const videoBlob = recordedChunks.value.length > 0
      ? new Blob(recordedChunks.value, { type: 'video/webm' })
      : new Blob([], { type: 'video/webm' });

    // Combine all text answers
    const textAnswers = questions.value
      .map((q, i) => `Вопрос ${i + 1}: ${q}\nОтвет: ${answers.value[i] || 'Без письменного ответа'}`)
      .join('\n\n');

    await apiService.submitInterview(
      props.vacancy.vacancy_id,
      videoBlob,
      textAnswers
    );

    emit('submitted');
  } catch (err: any) {
    error.value = err.response?.data?.detail || 'Ошибка при отправке интервью';
    console.error('Submit error:', err);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  // Auto-enable camera on mount
  enableCamera();
});

onUnmounted(() => {
  // Cleanup camera stream
  if (mediaStream.value) {
    mediaStream.value.getTracks().forEach(track => track.stop());
  }

  if (recordingInterval.value) {
    clearInterval(recordingInterval.value);
  }
});
</script>