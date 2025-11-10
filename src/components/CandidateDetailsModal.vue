<!-- src/components/CandidateDetailsModal.vue -->
<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show && candidate"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto"
        @click.self="closeModal">
        <div class="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto my-8">
          <div class="sticky top-0 bg-white p-6 border-b flex items-center justify-between z-10">
            <h2 class="text-2xl font-bold text-gray-800">{{ candidate.candidate.full_name }}</h2>
            <button @click="closeModal" class="text-gray-500 hover:text-gray-700 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="p-6">
            <div v-if="candidate.resume" class="space-y-6">
              <!-- Contact Info -->
              <div class="bg-gray-50 rounded-lg p-4">
                <h3 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Контакты
                </h3>
                <div class="space-y-2 text-gray-700">
                  <p><strong>Email:</strong> {{ candidate.resume.contact_email }}</p>
                  <p v-if="candidate.resume.contact_phone">
                    <strong>Телефон:</strong> {{ candidate.resume.contact_phone }}
                  </p>
                  <p v-if="candidate.resume.birth_date">
                    <strong>Дата рождения:</strong> {{ formatDate(candidate.resume.birth_date) }}
                  </p>
                </div>
              </div>

              <!-- Education -->
              <div v-if="candidate.resume.education">
                <h3 class="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path
                      d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                  </svg>
                  Образование
                </h3>
                <p class="text-gray-700 whitespace-pre-wrap">{{ candidate.resume.education }}</p>
              </div>

              <!-- Work Experience -->
              <div v-if="candidate.resume.work_experience">
                <h3 class="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Опыт работы
                </h3>
                <p class="text-gray-700 whitespace-pre-wrap">{{ candidate.resume.work_experience }}</p>
              </div>

              <!-- Skills -->
              <div v-if="candidate.resume.skills">
                <h3 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Навыки
                </h3>
                <div class="flex flex-wrap gap-2">
                  <span v-for="(skill, i) in skills" :key="i"
                    class="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    {{ skill }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Interview Results -->
            <div v-if="candidate.interviews.length > 0" class="mt-8 pt-6 border-t">
              <h3 class="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Результаты интервью
              </h3>

              <div v-for="interview in candidate.interviews" :key="interview.interview1_id"
                class="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 mb-4">
                <div class="grid grid-cols-2 gap-6 mb-6">
                  <div class="bg-white rounded-lg p-4 shadow-sm">
                    <p class="text-sm text-gray-600 mb-1">Soft Skills</p>
                    <div class="flex items-baseline gap-2">
                      <p class="text-3xl font-bold text-indigo-600">
                        {{ interview.soft_skills_score }}
                      </p>
                      <span class="text-gray-500">/100</span>
                    </div>
                    <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
                      <div class="bg-indigo-600 h-2 rounded-full transition-all"
                        :style="{ width: `${interview.soft_skills_score}%` }"></div>
                    </div>
                  </div>

                  <div class="bg-white rounded-lg p-4 shadow-sm">
                    <p class="text-sm text-gray-600 mb-1">Уверенность</p>
                    <div class="flex items-baseline gap-2">
                      <p class="text-3xl font-bold text-blue-600">
                        {{ interview.confidence_score }}
                      </p>
                      <span class="text-gray-500">/100</span>
                    </div>
                    <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
                      <div class="bg-blue-600 h-2 rounded-full transition-all"
                        :style="{ width: `${interview.confidence_score}%` }"></div>
                    </div>
                  </div>
                </div>

                <p class="text-sm text-gray-600 mb-2">
                  Дата прохождения: {{ formatDate(interview.interview_date) }}
                </p>

                <!-- Video Player Mock -->
                <div v-if="interview.video_path" class="mt-4">
                  <h4 class="font-medium text-gray-800 mb-2">Видео интервью</h4>
                  <div class="bg-gray-800 rounded-lg h-64 flex items-center justify-center">
                    <div class="text-center text-white">
                      <svg class="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p class="text-sm">Видеозапись интервью</p>
                      <p class="text-xs text-gray-400 mt-1">{{ interview.video_path }}</p>
                    </div>
                  </div>
                </div>

                <!-- Text Answers -->
                <div v-if="interview.candidate_answers" class="mt-4">
                  <h4 class="font-medium text-gray-800 mb-2">Ответы кандидата</h4>
                  <div class="bg-white rounded-lg p-4 text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {{ interview.candidate_answers }}
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="mt-8 pt-6 border-t text-center text-gray-500">
              <svg class="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>Кандидат еще не проходил интервью</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CandidateWithResume } from '@/types';

const props = defineProps<{
  show: boolean;
  candidate: CandidateWithResume | null;
}>();

const emit = defineEmits<{
  'update:show': [value: boolean];
}>();

const skills = computed(() => {
  if (!props.candidate?.resume?.skills) return [];
  return props.candidate.resume.skills.split(',').map(s => s.trim()).filter(Boolean);
});

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const closeModal = () => {
  emit('update:show', false);
};
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>