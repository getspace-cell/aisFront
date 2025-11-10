<!-- src/App.vue -->
<template>
  <div id="app">
    <AuthPage v-if="!authStore.isAuthenticated" />
    <HRDashboard v-else-if="authStore.isHR" />
    <CandidateDashboard v-else-if="authStore.isCandidate" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import AuthPage from '@/components/AuthPage.vue';
import HRDashboard from '@/components/HRDashboard.vue';
import CandidateDashboard from '@/components/CandidateDashboard.vue';

const authStore = useAuthStore();

onMounted(async () => {
  await authStore.initAuth();
});
</script>

<style>


#app {
  min-height: 100vh;
}
</style>