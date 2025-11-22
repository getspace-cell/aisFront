<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  current: number,
  total: number
}>()

const progressPercent = computed(()=>{
  if(!props.total && props.current<=0) return 0
  const precent = (props.current/props.total) *100
  return precent
})
</script>

<template>
  <div class="w-full">
    <h2>Собеседование:</h2>
    <h3 class="mb-2">Вопрос {{ props.current }} из {{ props.total }}</h3>
    <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
      <div class="h-full bg-[#1e3a8a] transition-all duration-300" :style="{ width: progressPercent + '%' }">
      </div>
    </div>
  </div>
</template>