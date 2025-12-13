<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useVacancyStore } from '@/stores/vacancy'
import { hrApi, userApi } from '@/services/api'
import HeaderComponent from '@/components/HeaderComponent.vue'
import type { User } from '@/types'

const router = useRouter()
const vacancyStore = useVacancyStore()

// Состояние
const activeTab = ref<'candidates' | 'vacancies'>('candidates')
const candidates = ref<User[]>([])
const loadingCandidates = ref(false)
const uploading = ref(false)

const showCreateModal = ref(false)
const creatingVacancy = ref(false)
const showUploadResult = ref(false)
const uploadResult = ref<any>(null)

const fileInput = ref<HTMLInputElement | null>(null)

const newVacancy = ref({
  position_title: '',
  job_description: '',
  requirements: '',
  questions: [''] as string[],
})

const stats = computed(() => ({
  totalCandidates: candidates.value.length,
  totalVacancies: vacancyStore.vacancies.length,
  openVacancies: vacancyStore.vacancies.filter(v => v.status === 'Открыта').length
}))

// Методы для работы с кандидатами
const loadCandidates = async () => {
  loadingCandidates.value = true
  try {
    const { data } = await userApi.getAll('Кандидат')
    // Фильтруем только кандидатов текущего HR (будет доступно после обновления API)
    candidates.value = data
  } catch (error) {
    console.error('Failed to load candidates:', error)
  } finally {
    loadingCandidates.value = false
  }
}

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    await uploadResumes(target.files[0])
  }
}

const handleDrop = async (event: DragEvent) => {
  const file = event.dataTransfer?.files[0]
  if (file && file.name.endsWith('.zip')) {
    await uploadResumes(file)
  } else {
    alert('Пожалуйста, загрузите ZIP файл')
  }
}

const uploadResumes = async (file: File) => {
  uploading.value = true
  try {
    const { data } = await hrApi.bulkUploadResumes(file)
    uploadResult.value = data
    showUploadResult.value = true

    // Обновляем список кандидатов
    await loadCandidates()
  } catch (error: any) {
    console.error('Upload failed:', error)
    alert(error.response?.data?.detail || 'Ошибка при загрузке резюме')
  } finally {
    uploading.value = false
  }
}

const closeUploadModal = () => {
  showUploadResult.value = false
  uploadResult.value = null
}

// Методы для работы с вакансиями
const addQuestion = () => {
  newVacancy.value.questions.push('')
}

const removeQuestion = (index: number) => {
  newVacancy.value.questions.splice(index, 1)
}

const handleCreateVacancy = async () => {
  if (candidates.value.length === 0) {
    alert('Сначала загрузите резюме кандидатов!')
    return
  }

  creatingVacancy.value = true
  try {
    const questions = newVacancy.value.questions.filter(q => q.trim())

    await vacancyStore.createVacancyWithMatching({
      position_title: newVacancy.value.position_title,
      job_description: newVacancy.value.job_description || undefined,
      requirements: newVacancy.value.requirements || undefined,
      questions: questions.length > 0 ? questions : undefined,
    })

    showCreateModal.value = false
    newVacancy.value = {
      position_title: '',
      job_description: '',
      requirements: '',
      questions: [''],
    }

    alert('Вакансия создана! Кандидаты автоматически проанализированы.')
  } catch (error: any) {
    console.error('Failed to create vacancy:', error)
    alert(error.response?.data?.detail || 'Ошибка при создании вакансии')
  } finally {
    creatingVacancy.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    loadCandidates(),
    vacancyStore.fetchVacancies()
  ])
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <HeaderComponent />

    <!-- Main Content -->
    <main class="container mx-auto px-6 py-8">
      <!-- Stats Cards -->
      <div class="grid md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-medium">Всего кандидатов</p>
              <p class="text-3xl font-bold text-gray-800 mt-1">{{ stats.totalCandidates }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-medium">Всего вакансий</p>
              <p class="text-3xl font-bold text-gray-800 mt-1">{{ stats.totalVacancies }}</p>
            </div>
            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm font-medium">Открытых вакансий</p>
              <p class="text-3xl font-bold text-gray-800 mt-1">{{ stats.openVacancies }}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-xl shadow-md mb-6">
        <div class="border-b border-gray-200">
          <nav class="flex">
            <button @click="activeTab = 'candidates'" :class="{
              'border-blue-500 text-blue-600': activeTab === 'candidates',
              'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300': activeTab !== 'candidates'
            }" class="px-6 py-4 text-sm font-medium border-b-2 transition">
              База кандидатов
            </button>
            <button @click="activeTab = 'vacancies'" :class="{
              'border-blue-500 text-blue-600': activeTab === 'vacancies',
              'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300': activeTab !== 'vacancies'
            }" class="px-6 py-4 text-sm font-medium border-b-2 transition">
              Мои вакансии
            </button>
          </nav>
        </div>

        <!-- Candidates Tab -->
        <div v-if="activeTab === 'candidates'" class="p-8">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-2xl font-bold text-gray-800">База кандидатов</h2>
              <p class="text-gray-600 mt-1">Загрузите резюме для создания базы кандидатов</p>
            </div>
          </div>

          <!-- Upload Zone -->
          <div v-if="candidates.length === 0 && !loadingCandidates" class="py-12">
            <div v-if="!uploading" @dragover.prevent @drop.prevent="handleDrop" @click="fileInput?.click()"
              class="border-4 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition">
              <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <h4 class="text-xl font-semibold text-gray-700 mb-2">Загрузите архив с резюме</h4>
              <p class="text-gray-500 mb-4">Перетащите ZIP файл или нажмите для выбора</p>
              <p class="text-sm text-gray-400">Система автоматически извлечет информацию через AI</p>
              <input ref="fileInput" type="file" accept=".zip" @change="handleFileSelect" class="hidden" />
            </div>
            <div v-else class="flex justify-center">
              <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          </div>

          <!-- Candidates List -->
          <div v-else-if="!loadingCandidates">
            <div class="flex justify-end mb-4">
              <button @click="fileInput?.click()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Добавить резюме
              </button>
              <input ref="fileInput" type="file" accept=".zip" @change="handleFileSelect" class="hidden" />
            </div>

            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div v-for="candidate in candidates" :key="candidate.user_id"
                class="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 hover:shadow-md transition">
                <h4 class="font-semibold text-gray-800">{{ candidate.full_name }}</h4>
                <p class="text-sm text-gray-600 mt-1">{{ candidate.email }}</p>
                <div class="mt-2 text-xs text-gray-500">
                  ID: {{ candidate.user_id }}
                </div>
              </div>
            </div>
          </div>

          <div v-else class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        </div>

        <!-- Vacancies Tab -->
        <div v-if="activeTab === 'vacancies'" class="p-8">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-2xl font-bold text-gray-800">Мои вакансии</h2>
              <p class="text-gray-600 mt-1">Управляйте вакансиями и отбирайте кандидатов</p>
            </div>
            <button @click="showCreateModal = true" :disabled="candidates.length === 0"
              class="px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Создать вакансию
            </button>
          </div>

          <!-- Empty State -->
          <div v-if="vacancyStore.vacancies.length === 0 && !vacancyStore.loading" class="text-center py-12">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-700 mb-2">Нет вакансий</h3>
            <p class="text-gray-500 mb-6">
              {{ candidates.length === 0
                ? 'Сначала загрузите резюме кандидатов'
                : 'Создайте первую вакансию для начала работы' }}
            </p>
            <button v-if="candidates.length > 0" @click="showCreateModal = true"
              class="px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
              Создать вакансию
            </button>
          </div>

          <!-- Vacancies Grid -->
          <div v-else-if="!vacancyStore.loading" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="vacancy in vacancyStore.vacancies" :key="vacancy.vacancy_id"
              @click="router.push(`/vacancy/${vacancy.vacancy_id}`)"
              class="bg-white rounded-xl shadow-md hover:shadow-xl transition cursor-pointer overflow-hidden border border-gray-200 hover:border-blue-300">
              <div class="p-6">
                <div class="flex items-start justify-between mb-4">
                  <span :class="{
                    'bg-green-100 text-green-700': vacancy.status === 'Открыта',
                    'bg-gray-100 text-gray-700': vacancy.status === 'Закрыта',
                    'bg-yellow-100 text-yellow-700': vacancy.status === 'На паузе',
                  }" class="px-3 py-1 rounded-full text-xs font-medium">
                    {{ vacancy.status }}
                  </span>
                </div>

                <h3 class="text-xl font-bold text-gray-800 mb-3">
                  {{ vacancy.position_title }}
                </h3>

                <p class="text-gray-600 text-sm mb-4 line-clamp-3">
                  {{ vacancy.job_description || 'Описание не указано' }}
                </p>

                <div class="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div class="text-sm text-gray-500">
                    {{ new Date(vacancy.created_at).toLocaleDateString('ru-RU') }}
                  </div>
                  <div class="flex items-center gap-1 text-blue-600">
                    <span class="text-sm font-medium">Смотреть</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        </div>
      </div>
    </main>

    <!-- Create Vacancy Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showCreateModal = false">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-8">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-2xl font-bold text-gray-800">Создать вакансию</h2>
              <p class="text-sm text-gray-600 mt-1">Система автоматически проанализирует всех кандидатов</p>
            </div>
            <button @click="showCreateModal = false" class="text-gray-400 hover:text-gray-600 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="handleCreateVacancy" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Название должности *
              </label>
              <input v-model="newVacancy.position_title" type="text" required
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Senior Backend Developer" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Описание работы
              </label>
              <textarea v-model="newVacancy.job_description" rows="4"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                placeholder="Разработка высоконагруженных систем..."></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Требования
              </label>
              <textarea v-model="newVacancy.requirements" rows="4"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                placeholder="Python 3.9+, FastAPI, PostgreSQL, Docker, опыт 5+ лет"></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Вопросы для интервью
              </label>
              <div class="space-y-3">
                <div v-for="(_, index) in newVacancy.questions" :key="index" class="flex gap-2">
                  <input v-model="newVacancy.questions[index]" type="text"
                    class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    :placeholder="`Вопрос ${index + 1}`" />
                  <button type="button" @click="removeQuestion(index)"
                    class="px-3 text-red-600 hover:text-red-700 transition">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              <button type="button" @click="addQuestion"
                class="mt-3 px-4 py-2 text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm font-medium">
                + Добавить вопрос
              </button>
            </div>

            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div class="flex gap-3">
                <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h4 class="text-sm font-medium text-blue-900">AI-анализ кандидатов</h4>
                  <p class="text-sm text-blue-800 mt-1">
                    После создания вакансии система автоматически проанализирует всех {{ candidates.length }} кандидатов
                    и выставит оценки соответствия. Это может занять несколько минут.
                  </p>
                </div>
              </div>
            </div>

            <div class="flex gap-3 pt-4">
              <button type="button" @click="showCreateModal = false"
                class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium">
                Отмена
              </button>
              <button type="submit" :disabled="creatingVacancy"
                class="flex-1 px-6 py-3 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50">
                {{ creatingVacancy ? 'Создание и анализ...' : 'Создать' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Upload Result Modal -->
    <div v-if="showUploadResult" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="closeUploadModal">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Результаты загрузки</h2>
            <button @click="closeUploadModal" class="text-gray-400 hover:text-gray-600 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div v-if="uploadResult" class="space-y-6">
            <!-- Summary -->
            <div class="grid grid-cols-3 gap-4">
              <div class="bg-blue-50 rounded-lg p-4 text-center">
                <div class="text-3xl font-bold text-blue-600">{{ uploadResult.total_processed }}</div>
                <div class="text-sm text-gray-600 mt-1">Обработано</div>
              </div>
              <div class="bg-green-50 rounded-lg p-4 text-center">
                <div class="text-3xl font-bold text-green-600">{{ uploadResult.successful }}</div>
                <div class="text-sm text-gray-600 mt-1">Успешно</div>
              </div>
              <div class="bg-red-50 rounded-lg p-4 text-center">
                <div class="text-3xl font-bold text-red-600">{{ uploadResult.failed }}</div>
                <div class="text-sm text-gray-600 mt-1">Ошибок</div>
              </div>
            </div>

            <!-- Message -->
            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
              <p class="text-green-800 font-medium">{{ uploadResult.message }}</p>
            </div>

            <!-- Candidates List -->
            <div>
              <h3 class="font-semibold text-gray-800 mb-3">Добавленные кандидаты:</h3>
              <div class="space-y-2 max-h-96 overflow-y-auto">
                <div v-for="(candidate, index) in uploadResult.candidates" :key="index"
                  class="border border-gray-200 rounded-lg p-4">
                  <div class="font-medium text-gray-800">{{ candidate.full_name }}</div>
                  <div class="text-sm text-gray-600 mt-1">{{ candidate.email }}</div>
                  <div v-if="candidate.desired_position" class="text-sm text-gray-500 mt-1">
                    Желаемая позиция: {{ candidate.desired_position }}
                  </div>
                  <div v-if="candidate.experience_years" class="text-sm text-gray-500">
                    Опыт: {{ candidate.experience_years }} лет
                  </div>
                </div>
              </div>
            </div>

            <button @click="closeUploadModal"
              class="w-full py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>