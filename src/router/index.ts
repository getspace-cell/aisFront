// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.ts'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: () => import('@/components/LandingPage.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginPage.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterPage.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardPage.vue'),
      meta: { requiresAuth: true, requiresHR: true },
    },
    {
      path: '/vacancy/:id',
      name: 'vacancy',
      component: () => import('@/views/VacancyDetailPage.vue'),
      meta: { requiresAuth: true, requiresHR: true },
    },
    {
      path: '/interview/:vacancyId',
      name: 'interview',
      component: () => import('@/views/InterviewPage.vue'),
      meta: { requiresAuth: true, requiresCandidate: true },
    },
    {
      path: '/candidateDashboard',
      name: 'cdashboard',
      component: ()=> import('@/views/CandidateDashboard.vue'),
      meta: {requiresAuth: true, requiresCandidate: true}
    }
  ],
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Инициализируем аутентификацию если есть токен
  if (authStore.token && !authStore.user) {
    try {
      await authStore.initAuth()
    } catch {
      // Ошибка инициализации - продолжаем навигацию
    }
  }

  // Проверка требования авторизации
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // Проверка роли HR
  if (to.meta.requiresHR && !authStore.isHR) {
    return next({ name: 'landing' })
  }

  // Проверка роли кандидата
  if (to.meta.requiresCandidate && !authStore.isCandidate) {
    return next({ name: 'landing' })
  }

  // Редирект авторизованных с главной страницы
  if (to.name === 'landing' && authStore.isAuthenticated) {
    if (authStore.isHR) {
      return next({ name: 'dashboard' })
    }
  }

  next()
})

export default router