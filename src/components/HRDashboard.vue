<!-- src/components/HRDashboard.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b">
      <div class="container mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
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
      <!-- Vacancies Header -->
      <div class="mb-6 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-800">Мои вакансии</h2>
        <button @click="showCreateModal = true"
          class="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Создать вакансию
        </button>
      </div>

      <!-- Vacancies List -->
      <div class="grid gap-4 mb-8">
        <div v-for="vacancy in vacancyStore.vacancies" :key="vacancy.vacancy_id" @click="selectVacancy(vacancy)" :class="[
          'bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-all border-2',
          selectedVacancy?.vacancy_id === vacancy.vacancy_id ? 'border-indigo-500' : 'border-transparent'
        ]">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {{ vacancy.position_title }}
              </h3>
              <p class="text-gray-600 text-sm mb-3">{{ vacancy.job_description }}</p>
              <div class="flex items-center gap-4 text-sm text-gray-500">
                <span class="flex items-center gap-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  {{ getCandidatesCount(vacancy.vacancy_id) }} кандидатов
                </span>
                <span class="px-2 py-1 bg-green-100 text-green-700 rounded">
                  {{ vacancy.status }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="vacancyStore.vacancies.length === 0" class="text-center py-12 text-gray-500">
          <p>Нет созданных вакансий</p>
        </div>
      </div>

      <!-- Candidates Management -->
      <div v-if="selectedVacancy" class="bg-white rounded-xl shadow-lg p-6">
        <h3 class="text-xl font-bold mb-4">Управление кандидатами</h3>

        <!-- Upload Section -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Загрузить резюме (ZIP архив)
          </label>
          <div class="flex gap-3">
            <input ref="fileInput" type="file" accept=".zip" @change="handleFileUpload" :disabled="isUploading"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg" />
            <div v-if="isUploading" class="flex items-center gap-2 text-indigo-600">
              <div class="animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
              <span>Обработка...</span>
            </div>
          </div>
        </div>

        <!-- Candidates List -->
        <div v-if="vacancyStore.candidates.length > 0">
          <!-- Filter & Actions -->
          <div class="mb-4 flex items-center justify-between gap-4">
            <div class="flex-1">
              <input v-model="filterQuery" type="text" placeholder="Поиск по имени, email, навыкам..."
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
            </div>
            <button @click="handleInvite" :disabled="selectedCandidates.size === 0"
              class="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Пригласить ({{ selectedCandidates.size }})
            </button>
          </div>

          <!-- Candidates Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <CandidateCard v-for="candidate in filteredCandidates" :key="candidate.candidate.user_id"
              :candidate="candidate" :is-selected="selectedCandidates.has(candidate.candidate.user_id)"
              @toggle="toggleCandidate(candidate.candidate.user_id)" @click="viewCandidateDetails(candidate)" />
          </div>
        </div>
      </div>
    </div>

    <!-- Create Vacancy Modal -->
    <CreateVacancyModal v-model:show="showCreateModal" @created="handleVacancyCreated" />

    <!-- Candidate Details Modal -->
    <CandidateDetailsModal v-model:show="showCandidateDetails" :candidate="selectedCandidateForView" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useVacancyStore } from '@/stores/vacancyStore'
import CandidateCard from './CandidateCard.vue'
import CreateVacancyModal from './CreateVacancyModal.vue'
import CandidateDetailsModal from './CandidateDetailsModal.vue'
import type { Vacancy, CandidateWithResume } from '@/types'

const authStore = useAuthStore()
const vacancyStore = useVacancyStore()

const selectedVacancy = ref<Vacancy | null>(null)
const showCreateModal = ref(false)
const showCandidateDetails = ref(false)
const selectedCandidateForView = ref<CandidateWithResume | null>(null)
const selectedCandidates = ref<Set<number>>(new Set())
const filterQuery = ref('')
const isUploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const filteredCandidates = computed(() => {
  if (!filterQuery.value) return vacancyStore.candidates

  const query = filterQuery.value.toLowerCase()
  return vacancyStore.candidates.filter(c => {
    return (
      c.candidate.full_name.toLowerCase().includes(query) ||
      c.candidate.email.toLowerCase().includes(query) ||
      c.resume?.skills?.toLowerCase().includes(query)
    )
  })
})

const getCandidatesCount = (vacancyId: number) => {
  if (selectedVacancy.value?.vacancy_id === vacancyId) {
    return vacancyStore.candidates.length
  }
  return 0
}

const selectVacancy = async (vacancy: Vacancy) => {
  selectedVacancy.value = vacancy
  vacancyStore.clearCandidates()
  selectedCandidates.value.clear()
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file || !selectedVacancy.value) return

  isUploading.value = true

  try {
    await vacancyStore.uploadResumes(selectedVacancy.value.vacancy_id, file)
  } catch (error) {
    console.error('Upload error:', error)
  } finally {
    isUploading.value = false
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
}

const toggleCandidate = (userId: number) => {
  if (selectedCandidates.value.has(userId)) {
    selectedCandidates.value.delete(userId)
  } else {
    selectedCandidates.value.add(userId)
  }
}

const handleInvite = async () => {
  if (selectedCandidates.value.size === 0 || !selectedVacancy.value) return

  try {
    await vacancyStore.inviteCandidates(
      Array.from(selectedCandidates.value),
      selectedVacancy.value.vacancy_id
    )
    alert(`Приглашения отправлены ${selectedCandidates.value.size} кандидатам!`)
    selectedCandidates.value.clear()
  } catch (error) {
    console.error('Invite error:', error)
  }
}

const viewCandidateDetails = (candidate: CandidateWithResume) => {
  selectedCandidateForView.value = candidate
  showCandidateDetails.value = true
}

const handleVacancyCreated = () => {
  vacancyStore.fetchVacancies()
}

onMounted(() => {
  vacancyStore.fetchVacancies()
})
</script>