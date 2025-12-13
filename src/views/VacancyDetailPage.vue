<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useVacancyStore } from '@/stores/vacancy'
import { resumeApi } from '@/services/api'
import type { Resume, VacancyMatchFilter } from '@/types'
import VacancyInterviewDetail from '@/components/VacancyInterviewDetail.vue'

const router = useRouter()
const route = useRoute()
const vacancyStore = useVacancyStore()

const vacancyId = ref(Number(route.params.id))
const vacancy = computed(() => vacancyStore.currentVacancy)
const matches = computed(() => vacancyStore.matches)
const loading = ref(true)
const updating = ref(false)

const showEditModal = ref(false)
const showInterviewModal = ref(false)
const showRejectModal = ref(false)
const selectedMatchId = ref<number | null>(null)
const rejectReason = ref('')

const selectedCandidates = ref<number[]>([])
const candidatesResumes = ref<Map<number, Resume>>(new Map())

// Фильтры
const filters = ref<VacancyMatchFilter>({
  min_overall_score: 0,
  hide_rejected: true,
  hide_invited: false,
  sort_by: 'overall_score',
  sort_desc: true,
})

const editForm = ref({
  position_title: '',
  job_description: '',
  requirements: '',
  status: 'Открыта' as 'Открыта' | 'Закрыта' | 'На паузе',
})

const selectedInterview = computed(() => {
  if (!selectedMatchId.value) return null
  const match = matches.value.find(m => m.match_id === selectedMatchId.value)
  if (!match) return null
  return vacancyStore.getCandidateInterview(match.candidate_id)
})

const selectableCandidates = computed(() =>
  matches.value.filter(m => !m.is_invited && !m.is_rejected)
)

const allSelected = computed(() => {
  return selectableCandidates.value.length > 0 &&
    selectableCandidates.value.every(m =>
      selectedCandidates.value.includes(m.candidate_id)
    )
})

const invitedCount = computed(() =>
  matches.value.filter(m => m.is_invited === 1).length
)

const rejectedCount = computed(() =>
  matches.value.filter(m => m.is_rejected === 1).length
)

const toggleAllCandidates = () => {
  if (allSelected.value) {
    selectedCandidates.value = []
  } else {
    selectedCandidates.value = selectableCandidates.value.map(m => m.candidate_id)
  }
}

const applyFilters = async () => {
  await vacancyStore.fetchFilteredMatches(vacancyId.value, filters.value)
  await loadMatchesResumes()
}

const loadMatchesResumes = async () => {
  const promises = matches.value.map(async (match) => {
    try {
      const { data } = await resumeApi.getByUserId(match.candidate_id)
      candidatesResumes.value.set(match.candidate_id, data)
    } catch (error) {
      console.error(`Failed to load resume for ${match.candidate_id}:`, error)
    }
  })
  await Promise.all(promises)
}

const handleInviteCandidates = async () => {
  if (selectedCandidates.value.length === 0) {
    alert('Выберите хотя бы одного кандидата')
    return
  }

  if (!confirm(`Пригласить ${selectedCandidates.value.length} кандидатов на интервью?`)) {
    return
  }

  try {
    await vacancyStore.inviteSelectedCandidates(vacancyId.value, selectedCandidates.value)
    selectedCandidates.value = []
    await applyFilters()
    alert('Приглашения успешно отправлены!')
  } catch (error) {
    console.error('Failed to invite candidates:', error)
    alert('Ошибка при отправке приглашений')
  }
}

const openRejectModal = (matchId: number) => {
  selectedMatchId.value = matchId
  rejectReason.value = ''
  showRejectModal.value = true
}

const handleRejectCandidate = async () => {
  if (!selectedMatchId.value) return

  const match = matches.value.find(m => m.match_id === selectedMatchId.value)
  if (!match) return

  try {
    await vacancyStore.rejectCandidate(
      vacancyId.value,
      match.candidate_id,
      rejectReason.value || undefined
    )
    showRejectModal.value = false
    selectedMatchId.value = null
    rejectReason.value = ''
    await applyFilters()
  } catch (error) {
    console.error('Failed to reject candidate:', error)
    alert('Ошибка при отклонении кандидата')
  }
}

const showInterviewDetails = (matchId: number) => {
  selectedMatchId.value = matchId
  showInterviewModal.value = true
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

const getScoreBgColor = (score: number) => {
  if (score >= 80) return 'bg-green-100'
  if (score >= 60) return 'bg-yellow-100'
  return 'bg-red-100'
}

const handleUpdateVacancy = async () => {
  updating.value = true
  try {
    await vacancyStore.updateVacancy(vacancyId.value, editForm.value)
    showEditModal.value = false
    alert('Вакансия успешно обновлена')
  } catch (error) {
    console.error('Failed to update vacancy:', error)
    alert('Ошибка при обновлении вакансии')
  } finally {
    updating.value = false
  }
}

const handleDeleteVacancy = async () => {
  if (!confirm('Вы уверены, что хотите удалить эту вакансию?')) {
    return
  }

  try {
    await vacancyStore.deleteVacancy(vacancyId.value)
    alert('Вакансия удалена')
    router.push('/dashboard')
  } catch (error) {
    console.error('Failed to delete vacancy:', error)
    alert('Ошибка при удалении вакансии')
  }
}

onMounted(async () => {
  loading.value = true
  try {
    await vacancyStore.fetchVacancyById(vacancyId.value)

    if (vacancy.value) {
      editForm.value = {
        position_title: vacancy.value.position_title,
        job_description: vacancy.value.job_description || '',
        requirements: vacancy.value.requirements || '',
        status: vacancy.value.status,
      }

      // Загружаем матчи с фильтрами
      await applyFilters()
    }
  } catch (error) {
    console.error('Failed to load vacancy:', error)
    alert('Ошибка при загрузке вакансии')
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button @click="router.push('/dashboard')" class="text-gray-600 hover:text-gray-800 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 class="text-xl font-bold text-gray-800">Управление вакансией</h1>
              <p class="text-sm text-gray-600">{{ vacancy?.position_title }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button @click="showEditModal = true"
              class="px-4 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm font-medium">
              Редактировать
            </button>
            <button @click="handleDeleteVacancy"
              class="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition text-sm font-medium">
              Удалить
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
    </div>

    <!-- Main Content -->
    <main v-else-if="vacancy" class="container mx-auto px-6 py-8">
      <!-- Vacancy Info -->
      <div class="bg-white rounded-xl shadow-md p-8 mb-8">
        <div class="flex items-start justify-between mb-6">
          <div>
            <h2 class="text-3xl font-bold text-gray-800 mb-2">{{ vacancy.position_title }}</h2>
            <span :class="{
              'bg-green-100 text-green-700': vacancy.status === 'Открыта',
              'bg-gray-100 text-gray-700': vacancy.status === 'Закрыта',
              'bg-yellow-100 text-yellow-700': vacancy.status === 'На паузе',
            }" class="px-3 py-1 rounded-full text-sm font-medium">
              {{ vacancy.status }}
            </span>
          </div>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-4 gap-4 mb-6">
          <div class="bg-blue-50 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-blue-600">{{ matches.length }}</div>
            <div class="text-sm text-gray-600">Всего кандидатов</div>
          </div>
          <div class="bg-green-50 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-green-600">{{ invitedCount }}</div>
            <div class="text-sm text-gray-600">Приглашено</div>
          </div>
          <div class="bg-red-50 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-red-600">{{ rejectedCount }}</div>
            <div class="text-sm text-gray-600">Отклонено</div>
          </div>
          <div class="bg-purple-50 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-purple-600">{{ selectedCandidates.length }}</div>
            <div class="text-sm text-gray-600">Выбрано</div>
          </div>
        </div>

        <!-- Description & Requirements -->
        <div class="space-y-4">
          <div v-if="vacancy.job_description">
            <h3 class="font-semibold text-gray-800 mb-2">Описание</h3>
            <p class="text-gray-600">{{ vacancy.job_description }}</p>
          </div>
          <div v-if="vacancy.requirements">
            <h3 class="font-semibold text-gray-800 mb-2">Требования</h3>
            <p class="text-gray-600">{{ vacancy.requirements }}</p>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">Фильтры</h3>

        <div class="grid md:grid-cols-4 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Мин. общий балл</label>
            <input v-model.number="filters.min_overall_score" type="number" min="0" max="100"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Мин. технический балл</label>
            <input v-model.number="filters.min_technical_score" type="number" min="0" max="100"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Сортировка</label>
            <select v-model="filters.sort_by"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="overall_score">Общий балл</option>
              <option value="technical_match_score">Технический</option>
              <option value="experience_match_score">Опыт</option>
              <option value="soft_skills_match_score">Soft Skills</option>
            </select>
          </div>

          <div class="flex items-end">
            <label class="flex items-center gap-2 cursor-pointer">
              <input v-model="filters.sort_desc" type="checkbox" class="w-4 h-4 text-blue-600 rounded" />
              <span class="text-sm text-gray-700">По убыванию</span>
            </label>
          </div>
        </div>

        <div class="flex gap-4 mb-4">
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="filters.hide_rejected" type="checkbox" class="w-4 h-4 text-blue-600 rounded" />
            <span class="text-sm text-gray-700">Скрыть отклоненных</span>
          </label>

          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="filters.hide_invited" type="checkbox" class="w-4 h-4 text-blue-600 rounded" />
            <span class="text-sm text-gray-700">Скрыть приглашенных</span>
          </label>
        </div>

        <button @click="applyFilters" :disabled="vacancyStore.matchesLoading"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
          {{ vacancyStore.matchesLoading ? 'Загрузка...' : 'Применить фильтры' }}
        </button>
      </div>

      <!-- Candidates Table -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">
              Кандидаты ({{ matches.length }})
            </h3>
            <button v-if="selectedCandidates.length > 0" @click="handleInviteCandidates"
              class="px-6 py-2 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
              Пригласить ({{ selectedCandidates.length }})
            </button>
          </div>
        </div>

        <div v-if="vacancyStore.matchesLoading" class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>

        <div v-else-if="matches.length === 0" class="p-12 text-center text-gray-500">
          Нет кандидатов, соответствующих фильтрам
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-4 py-3 text-left">
                  <input type="checkbox" @change="toggleAllCandidates" :checked="allSelected"
                    class="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500" />
                </th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Кандидат</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Общий</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Технический</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Опыт</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Soft Skills</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Навыки</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Статус</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Действия</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="match in matches" :key="match.match_id" class="hover:bg-gray-50 transition">
                <td class="px-4 py-4">
                  <input type="checkbox" :value="match.candidate_id" v-model="selectedCandidates"
                    :disabled="match.is_invited === 1 || match.is_rejected === 1"
                    class="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50" />
                </td>
                <td class="px-4 py-4">
                  <div class="font-medium text-gray-800">{{ match.candidate_name }}</div>
                  <div v-if="candidatesResumes.get(match.candidate_id)?.contact_email" class="text-sm text-gray-600">
                    {{ candidatesResumes.get(match.candidate_id)?.contact_email }}
                  </div>
                </td>
                <td class="px-4 py-4">
                  <span :class="[getScoreBgColor(match.overall_score), getScoreColor(match.overall_score)]"
                    class="px-2 py-1 rounded-full text-sm font-bold">
                    {{ match.overall_score }}
                  </span>
                </td>
                <td class="px-4 py-4">
                  <span v-if="match.technical_match_score" class="text-sm font-medium text-gray-700">
                    {{ match.technical_match_score }}
                  </span>
                  <span v-else class="text-sm text-gray-400">—</span>
                </td>
                <td class="px-4 py-4">
                  <span v-if="match.experience_match_score" class="text-sm font-medium text-gray-700">
                    {{ match.experience_match_score }}
                  </span>
                  <span v-else class="text-sm text-gray-400">—</span>
                </td>
                <td class="px-4 py-4">
                  <span v-if="match.soft_skills_match_score" class="text-sm font-medium text-gray-700">
                    {{ match.soft_skills_match_score }}
                  </span>
                  <span v-else class="text-sm text-gray-400">—</span>
                </td>
                <td class="px-4 py-4">
                  <div v-if="match.matched_skills && match.matched_skills.length > 0" class="text-sm text-green-600">
                    ✓ {{ match.matched_skills.length }}
                  </div>
                  <div v-if="match.missing_skills && match.missing_skills.length > 0" class="text-sm text-red-600">
                    ✗ {{ match.missing_skills.length }}
                  </div>
                </td>
                <td class="px-4 py-4">
                  <span v-if="match.is_invited === 1"
                    class="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    Приглашен
                  </span>
                  <span v-else-if="match.is_rejected === 1"
                    class="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                    Отклонен
                  </span>
                  <span v-else class="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                    Новый
                  </span>
                </td>
                <td class="px-4 py-4">
                  <div class="flex gap-2">
                    <button v-if="match.is_invited === 1" @click="showInterviewDetails(match.match_id)"
                      class="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      Интервью
                    </button>
                    <button v-if="match.is_rejected === 0 && match.is_invited === 0"
                      @click="openRejectModal(match.match_id)"
                      class="text-red-600 hover:text-red-700 text-sm font-medium">
                      Отклонить
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showEditModal = false">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div class="p-8">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">Редактировать вакансию</h2>
          <form @submit.prevent="handleUpdateVacancy" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Название</label>
              <input v-model="editForm.position_title" type="text"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Описание</label>
              <textarea v-model="editForm.job_description" rows="4"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Требования</label>
              <textarea v-model="editForm.requirements" rows="4"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Статус</label>
              <select v-model="editForm.status"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="Открыта">Открыта</option>
                <option value="Закрыта">Закрыта</option>
                <option value="На паузе">На паузе</option>
              </select>
            </div>

            <div class="flex gap-3 pt-4">
              <button type="button" @click="showEditModal = false"
                class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium">
                Отмена
              </button>
              <button type="submit" :disabled="updating"
                class="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
                {{ updating ? 'Сохранение...' : 'Сохранить' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Reject Modal -->
    <div v-if="showRejectModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showRejectModal = false">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Отклонить кандидата</h2>
        <p class="text-gray-600 mb-4">Укажите причину отклонения (опционально):</p>

        <textarea v-model="rejectReason" rows="4" placeholder="Причина отклонения..."
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-4"></textarea>

        <div class="flex gap-3">
          <button @click="showRejectModal = false"
            class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium">
            Отмена
          </button>
          <button @click="handleRejectCandidate"
            class="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium">
            Отклонить
          </button>
        </div>
      </div>
    </div>

    <!-- Interview Modal -->
    <div v-if="showInterviewModal && selectedInterview"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showInterviewModal = false; selectedMatchId = null">
      <VacancyInterviewDetail :selectedInterview="selectedInterview" />
    </div>
  </div>
</template>