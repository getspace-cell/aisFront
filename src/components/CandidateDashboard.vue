<!-- src/components/CandidateDashboard.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b">
      <div class="container mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <div>
            <h1 class="text-xl font-bold text-gray-800">Simple HR</h1>
            <p class="text-sm text-gray-600">{{ authStore.user?.full_name }}</p>
          </div>
        </div>
        <button @click="authStore.logout"
          class="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Выход
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="container mx-auto px-4 py-8">
      <!-- If viewing interview -->
      <div v-if="currentVacancy && isInterviewMode" class="max-w-4xl mx-auto">
        <InterviewPage :vacancy="currentVacancy" @submitted="handleInterviewSubmitted" @cancel="cancelInterview" />
      </div>

      <!-- Dashboard view -->
      <div v-else>
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Мои интервью</h2>

        <div v-if="interviews.length > 0" class="grid gap-4">
          <div v-for="interview in interviews" :key="interview.interview1_id" class="bg-white rounded-lg shadow-md p-6">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-800 mb-2">
                  Интервью пройдено
                </h3>
                <p class="text-sm text-gray-600 mb-4">
                  Дата: {{ formatDate(interview.interview_date) }}
                </p>

                <div class="grid grid-cols-2 gap-4">
                  <div class="bg-indigo-50 rounded-lg p-3">
                    <p class="text-sm text-gray-600 mb-1">Soft Skills</p>
                    <p class="text-2xl font-bold text-indigo-600">
                      {{ interview.soft_skills_score }}/100
                    </p>
                  </div>
                  <div class="bg-blue-50 rounded-lg p-3">
                    <p class="text-sm text-gray-600 mb-1">Уверенность</p>
                    <p class="text-2xl font-bold text-blue-600">
                      {{ interview.confidence_score }}/100
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-12">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="text-gray-600 mb-4">У вас пока нет пройденных интервью</p>
          <p class="text-sm text-gray-500">Дождитесь приглашения от HR</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { apiService } from '@/services/api';
import InterviewPage from './InterviewPage.vue';
import type { Vacancy, InterviewStage1 } from '@/types';

const authStore = useAuthStore();
const route = useRoute();

const interviews = ref<InterviewStage1[]>([]);
const currentVacancy = ref<Vacancy | null>(null);
const isInterviewMode = ref(false);

const loadInterviews = async () => {
  try {
    interviews.value = await apiService.getMyInterviews();
  } catch (error) {
    console.error('Failed to load interviews:', error);
  }
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const handleInterviewSubmitted = () => {
  isInterviewMode.value = false;
  currentVacancy.value = null;
  loadInterviews();
};

const cancelInterview = () => {
  isInterviewMode.value = false;
  currentVacancy.value = null;
};

onMounted(async () => {
  await loadInterviews();

  // Check if coming from interview invitation link
  const vacancyId = route.query.vacancy_id;
  if (vacancyId) {
    try {
      const vacancy = await apiService.getVacancy(Number(vacancyId));
      currentVacancy.value = vacancy;
      isInterviewMode.value = true;
    } catch (error) {
      console.error('Failed to load vacancy:', error);
    }
  }
});
</script>