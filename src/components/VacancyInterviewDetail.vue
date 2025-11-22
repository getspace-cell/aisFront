<script setup lang="ts">
import type { InterviewStage1 } from '@/types'

defineProps<{
  selectedInterview: InterviewStage1
}>()
</script>

<template>
  <div class="bg-white rounded-2xl  max-w-4xl w-full max-h-[90vh] overflow-y-auto">
    <div class="p-8">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Детали интервью</h2>
      </div>

      <div class="space-y-6">
        <!-- Scores -->
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-blue-50 rounded-lg p-4">
            <div class="text-sm text-gray-600 mb-1">Soft Skills</div>
            <div class="text-3xl font-bold text-blue-600">
              {{ selectedInterview.soft_skills_score || '—' }}/100
            </div>
          </div>
          <div class="bg-purple-50 rounded-lg p-4">
            <div class="text-sm text-gray-600 mb-1">Confidence</div>
            <div class="text-3xl font-bold text-purple-600">
              {{ selectedInterview.confidence_score || '—' }}/100
            </div>
          </div>
        </div>

        <!-- Questions & Answers -->
        <div v-if="selectedInterview.candidate_answers">
          <h3 class="font-semibold text-gray-800 mb-3">Ответы кандидата</h3>
          <div class="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
            <p class="text-gray-700 whitespace-pre-wrap">{{ selectedInterview.candidate_answers }}</p>
          </div>
        </div>

        <!-- Video -->
        <div v-if="selectedInterview.video_path">
          <h3 class="font-semibold text-gray-800 mb-3">Видео интервью</h3>
          <div class="bg-gray-100 rounded-lg p-8 text-center">
            <video class="mx-auto" width="480" controls
              :src="`http://localhost:8000/videos/${selectedInterview.video_path.split('/').pop()}`">
              Ваш браузер не поддерживает воспроизведение видео.
            </video>
          </div>
        </div>
      </div>
    </div>
  </div>

</template>