<!-- src/components/CandidateCard.vue -->
<template>
  <div :class="[
    'bg-white rounded-lg shadow-md p-4 border-2 transition-all cursor-pointer hover:shadow-lg',
    isSelected ? 'border-indigo-500' : 'border-transparent'
  ]">
    <div class="flex items-start justify-between mb-3">
      <div class="flex-1" @click="$emit('click')">
        <h3 class="font-semibold text-lg text-gray-800">{{ candidate.candidate.full_name }}</h3>
        <p class="text-sm text-gray-600">{{ candidate.candidate.email }}</p>
      </div>
      <input type="checkbox" :checked="isSelected" @change="$emit('toggle')"
        class="w-5 h-5 text-indigo-600 rounded cursor-pointer" />
    </div>

    <div v-if="candidate.resume" class="space-y-2 text-sm" @click="$emit('click')">
      <div class="flex items-center gap-2 text-gray-700">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Опыт: {{ experienceYears }} {{ getYearsText(experienceYears) }}</span>
      </div>

      <div v-if="candidate.resume.birth_date" class="flex items-center gap-2 text-gray-700">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span>Возраст: {{ age }} лет</span>
      </div>

      <div v-if="skills.length > 0" class="flex flex-wrap gap-1 mt-2">
        <span v-for="(skill, i) in skills.slice(0, 3)" :key="i"
          class="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
          {{ skill }}
        </span>
        <span v-if="skills.length > 3" class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
          +{{ skills.length - 3 }}
        </span>
      </div>
    </div>

    <div v-if="candidate.interviews.length > 0" class="mt-3 pt-3 border-t">
      <div class="flex items-center gap-2 text-sm">
        <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-gray-700">
          Интервью пройдено ({{ candidate.interviews[0].soft_skills_score }}/100)
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CandidateWithResume } from '@/types';

const props = defineProps<{
  candidate: CandidateWithResume;
  isSelected: boolean;
}>();

defineEmits<{
  toggle: [];
  click: [];
}>();

const experienceYears = computed(() => {
  if (!props.candidate.resume?.work_experience) return 0;
  const match = props.candidate.resume.work_experience.match(/(\d+)\s*(?:год|лет|года)/);
  return match ? parseInt(match[1]) : 0;
});

const age = computed(() => {
  if (!props.candidate.resume?.birth_date) return 0;
  const birthDate = new Date(props.candidate.resume.birth_date);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

const skills = computed(() => {
  if (!props.candidate.resume?.skills) return [];
  return props.candidate.resume.skills.split(',').map(s => s.trim()).filter(Boolean);
});

const getYearsText = (years: number): string => {
  if (years === 1) return 'год';
  if (years >= 2 && years <= 4) return 'года';
  return 'лет';
};
</script>