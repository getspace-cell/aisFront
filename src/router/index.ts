// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore.ts'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/App.vue')
    },
    {
      path: '/interview/:vacancyId',
      name: 'interview',
      component: () => import('@/components/CandidateDashboard.vue'),
      meta: { requiresAuth: true, requiresCandidate: true }
    }
  ]
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.user && authStore.token) {
    await authStore.initAuth()
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/')
  } else if (to.meta.requiresCandidate && !authStore.isCandidate) {
    next('/')
  } else {
    next()
  }
})

export default router