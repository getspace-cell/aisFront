<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVacancyStore } from '@/stores/vacancy'
import HeaderComponent from '@/components/HeaderComponent.vue'

const router = useRouter()
const vacancyStore = useVacancyStore()

const showCreateModal = ref(false)
const creatingVacancy = ref(false)

const newVacancy = ref({
  position_title: '',
  job_description: '',
  requirements: '',
  questions: [''] as string[],
})

const addQuestion = () => {
  newVacancy.value.questions.push('')
}

const removeQuestion = (index: number) => {
  newVacancy.value.questions.splice(index, 1)
}

const handleCreateVacancy = async () => {
  creatingVacancy.value = true
  try {
    // Фильтруем пустые вопросы
    const questions = newVacancy.value.questions.filter(q => q.trim())

    await vacancyStore.createVacancy({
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
  } catch (error) {
    console.error('Failed to create vacancy:', error)
    alert('Ошибка при создании вакансии')
  } finally {
    creatingVacancy.value = false
  }
}

onMounted(async () => {
  await vacancyStore.fetchVacancies()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

<template>
  <div class="min-h-screen bg-gray-50">
      <HeaderComponent />
      <!-- Main Content -->
      <main class="container mx-auto px-6 py-8">
        <!-- Header Actions -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-3xl font-bold text-gray-800">Мои вакансии</h2>
            <p class="text-gray-600 mt-1">Управляйте вакансиями и кандидатами</p>
          </div>
          <button @click="showCreateModal = true"
            class="px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Создать вакансию
          </button>
        </div>

        <!-- Loading State -->
        <div v-if="vacancyStore.loading" class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>

        <!-- Empty State -->
        <div v-else-if="vacancyStore.vacancies.length === 0" class="text-center py-20">
          <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-700 mb-2">Нет вакансий</h3>
          <p class="text-gray-500 mb-6">Создайте первую вакансию для начала работы</p>
          <button @click="showCreateModal = true"
            class="px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
            Создать вакансию
          </button>
        </div>

        <!-- Vacancies Grid -->
        <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="vacancy in vacancyStore.vacancies" :key="vacancy.vacancy_id"
            @click="router.push(`/vacancy/${vacancy.vacancy_id}`)"
            class="bg-white rounded-xl shadow-md hover:shadow-xl transition cursor-pointer overflow-hidden border border-gray-200 hover:border-blue-300">
            <!-- Status Badge -->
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

              <!-- Title -->
              <h3 class="text-xl font-bold text-gray-800 mb-3 line-clamp-2">
                {{ vacancy.position_title }}
              </h3>

              <!-- Description -->
              <p class="text-gray-600 text-sm mb-4 line-clamp-3">
                {{ vacancy.job_description || 'Описание не указано' }}
              </p>

              <!-- Requirements -->
              <div v-if="vacancy.requirements" class="mb-4">
                <p class="text-xs font-medium text-gray-500 mb-2">Требования:</p>
                <p class="text-sm text-gray-700 line-clamp-2">{{ vacancy.requirements }}</p>
              </div>

              <!-- Stats -->
              <div class="flex items-center justify-between pt-4 border-t border-gray-100">
                <div class="flex items-center gap-2 text-sm text-gray-600">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span class="font-medium">{{ vacancy.candidate_ids?.length || 0 }} кандидатов</span>
                </div>

                <div class="text-xs text-gray-400">
                  {{ new Date(vacancy.created_at).toLocaleDateString('ru-RU') }}
                </div>
              </div>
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
              <h2 class="text-2xl font-bold text-gray-800">Создать вакансию</h2>
              <button @click="showCreateModal = false" class="text-gray-400 hover:text-gray-600 transition">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form @submit.prevent="handleCreateVacancy" class="space-y-6">
              <!-- Title -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Название должности *
                </label>
                <input v-model="newVacancy.position_title" type="text" required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Python Developer" />
              </div>

              <!-- Description -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Описание работы
                </label>
                <textarea v-model="newVacancy.job_description" rows="4"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Описание должности и обязанностей..."></textarea>
              </div>

              <!-- Requirements -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Требования
                </label>
                <textarea v-model="newVacancy.requirements" rows="4"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Python 3.9+, FastAPI, PostgreSQL..."></textarea>
              </div>

              <!-- Questions -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Вопросы для интервью
                </label>
                <div class="space-y-3">
                  <div v-for="(question, index) in newVacancy.questions" :key="index" class="flex gap-2">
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

              <!-- Buttons -->
              <div class="flex gap-3 pt-4">
                <button type="button" @click="showCreateModal = false"
                  class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium">
                  Отмена
                </button>
                <button type="submit" :disabled="creatingVacancy"
                  class="flex-1 px-6 py-3 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50">
                  {{ creatingVacancy ? 'Создание...' : 'Создать' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
  </div>
</template>