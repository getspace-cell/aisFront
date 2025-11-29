<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useVacancyStore } from '@/stores/vacancy'
import { resumeApi } from '@/services/api'
import type { Resume, InterviewStage1 } from '@/types'
import VacancyInterviewDetail from '@/components/VacancyInterviewDetail.vue'

const router = useRouter()
const route = useRoute()
const vacancyStore = useVacancyStore()

const vacancyId = ref(Number(route.params.id))
const vacancy = computed(() => vacancyStore.currentVacancy)
const loading = ref(true)
const uploading = ref(false)
const inviting = ref(false)
const updating = ref(false)

const showUploadResult = ref(false)
const uploadResult = ref<any>(null)

const showEditModal = ref(false)
const showInterviewModal = ref(false)
const selectedInterview = ref<InterviewStage1 | null>(null)

const selectedCandidates = ref<number[]>([])
const candidatesResumes = ref<Map<number, Resume>>(new Map())

const fileInput = ref<HTMLInputElement | null>(null)

const editForm = ref({
  position_title: '',
  job_description: '',
  requirements: '',
  status: 'Открыта' as 'Открыта' | 'Закрыта' | 'На паузе',
})

const candidatesWithResumes = computed(() => {
  return vacancyStore.candidates.map(candidate => ({
    user: candidate,
    resume: candidatesResumes.value.get(candidate.user_id),
    interview: vacancyStore.getCandidateInterview(candidate.user_id)
  }))
})

const interviewResults = computed(() => {
  return vacancyStore.interviews
    .filter(i => i.vacancy_id === vacancyId.value)
    .map(interview => ({
      interview,
      candidate: vacancyStore.candidates.find(c => c.user_id === interview.candidate_id)!
    }))
    .filter(r => r.candidate)
})

const allSelected = computed(() => {
  const selectableCandidates = candidatesWithResumes.value.filter(c => !c.interview)
  return selectableCandidates.length > 0 &&
    selectableCandidates.every(c => selectedCandidates.value.includes(c.user.user_id))
})

const toggleAllCandidates = () => {
  const selectableCandidates = candidatesWithResumes.value
    .filter(c => !c.interview)
    .map(c => c.user.user_id)

  if (allSelected.value) {
    selectedCandidates.value = []
  } else {
    selectedCandidates.value = selectableCandidates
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
    const result = await vacancyStore.uploadResumes(vacancyId.value, file)
    uploadResult.value = result
    showUploadResult.value = true

    // Загружаем резюме для новых кандидатов
    await loadCandidatesResumes()
  } catch (error) {
    console.error('Upload failed:', error)
    alert('Ошибка при загрузке резюме')
  } finally {
    uploading.value = false
  }
}

const closeUploadModal = () => {
  showUploadResult.value = false
  uploadResult.value = null
}

const loadCandidatesResumes = async () => {
  const promises = vacancyStore.candidates.map(async (candidate) => {
    try {
      const { data } = await resumeApi.getByUserId(candidate.user_id)
      candidatesResumes.value.set(candidate.user_id, data)
    } catch (error) {
      console.error(`Failed to load resume for ${candidate.user_id}:`, error)
    }
  })
  await Promise.all(promises)
}

const handleInviteCandidates = async () => {
  if (selectedCandidates.value.length === 0) {
    alert('Выберите хотя бы одного кандидата')
    return
  }

  inviting.value = true
  try {
    const result = await vacancyStore.inviteCandidates(
      vacancyId.value,
      selectedCandidates.value
    )

    alert(`Приглашения отправлены: ${result.successful_invites} из ${result.total_invited}`)
    selectedCandidates.value = []
  } catch (error) {
    console.error('Failed to invite candidates:', error)
    alert('Ошибка при отправке приглашений')
  } finally {
    inviting.value = false
  }
}

const showInterviewDetails = (candidate: any) => {
  selectedInterview.value = candidate.interview
  showInterviewModal.value = true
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

      // Загружаем резюме кандидатов
      await loadCandidatesResumes()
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
      <!-- Vacancy Info Card -->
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
          <div class="text-right text-sm text-gray-500">
            Создана: {{ new Date(vacancy.created_at).toLocaleDateString('ru-RU') }}
          </div>
        </div>

        <div class="space-y-6">
          <!-- Description -->
          <div v-if="vacancy.job_description">
            <h3 class="text-lg font-semibold text-gray-800 mb-2">Описание</h3>
            <p class="text-gray-600 whitespace-pre-wrap">{{ vacancy.job_description }}</p>
          </div>

          <!-- Requirements -->
          <div v-if="vacancy.requirements">
            <h3 class="text-lg font-semibold text-gray-800 mb-2">Требования</h3>
            <p class="text-gray-600 whitespace-pre-wrap">{{ vacancy.requirements }}</p>
          </div>

          <!-- Questions -->
          <div v-if="vacancy.questions && vacancy.questions.length > 0">
            <h3 class="text-lg font-semibold text-gray-800 mb-3">Вопросы для интервью</h3>
            <ol class="space-y-2">
              <li v-for="(question, index) in vacancy.questions" :key="index" class="flex gap-3 text-gray-700">
                <span class="font-medium text-blue-600">{{ index + 1 }}.</span>
                <span>{{ question }}</span>
              </li>
            </ol>
          </div>
        </div>
      </div>

      <!-- Candidates Section -->
      <div class="bg-white rounded-xl shadow-md p-8">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-2xl font-bold text-gray-800">
            Кандидаты ({{ vacancyStore.candidates.length }})
          </h3>
          <button v-if="vacancyStore.candidates.length > 0 && selectedCandidates.length > 0"
            @click="handleInviteCandidates" :disabled="inviting"
            class="px-6 py-2 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50">
            {{ inviting ? 'Отправка...' : `Пригласить (${selectedCandidates.length})` }}
          </button>
        </div>

        <!-- Upload Zone (if no candidates) -->


        <div v-if="vacancyStore.candidates.length === 0" class="py-12">
          <div v-if="!uploading" @dragover.prevent @drop.prevent="handleDrop" @click="fileInput?.click()"
            class="border-4 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition">
            <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <h4 class="text-xl font-semibold text-gray-700 mb-2">Загрузите архив с резюме</h4>
            <p class="text-gray-500 mb-4">Перетащите ZIP файл или нажмите для выбора</p>
            <p class="text-sm text-gray-400">Поддерживается: ZIP с PDF резюме</p>
            <input ref="fileInput" type="file" accept=".zip" @change="handleFileSelect" class="hidden" />
          </div>
          <div v-else>
            Загрузка...
          </div>
        </div>

        <!-- Candidates Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-4 py-3 text-left">
                  <input type="checkbox" @change="toggleAllCandidates" :checked="allSelected"
                    class="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500" />
                </th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">ФИО</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Телефон</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Опыт работы</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Навыки</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Статус</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Действия</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="candidate in candidatesWithResumes" :key="candidate.user.user_id"
                class="hover:bg-gray-50 transition">
                <td class="px-4 py-4">
                  <input type="checkbox" :value="candidate.user.user_id" v-model="selectedCandidates"
                    :disabled="!!candidate.interview"
                    class="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50" />
                </td>
                <td class="px-4 py-4">
                  <div class="font-medium text-gray-800">{{ candidate.user.full_name }}</div>
                </td>
                <td class="px-4 py-4 text-sm text-gray-600">
                  {{ candidate.resume?.contact_email || candidate.user.email }}
                </td>
                <td class="px-4 py-4 text-sm text-gray-600">
                  {{ candidate.resume?.contact_phone || '—' }}
                </td>
                <td class="px-4 py-4 text-sm text-gray-600 max-w-xs">
                  <div class="line-clamp-2">{{ candidate.resume?.work_experience || '—' }}</div>
                </td>
                <td class="px-4 py-4 text-sm text-gray-600 max-w-xs">
                  <div class="line-clamp-2">{{ candidate.resume?.skills || '—' }}</div>
                </td>
                <td class="px-4 py-4">
                  <span v-if="candidate.interview" :class="{
                    'bg-green-100 text-green-700': candidate.interview.interview_date,
                    'bg-yellow-100 text-yellow-700': !candidate.interview.interview_date,
                  }" class="px-2 py-1 rounded-full text-xs font-medium">
                    {{ candidate.interview.interview_date ? 'Завершено' : 'Приглашен' }}
                  </span>
                  <span v-else class="px-1 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                    Не приглашен
                  </span>
                </td>
                <td class="px-4 py-4">
                  <button v-if="candidate.interview" @click="showInterviewDetails(candidate)"
                    class="text-blue-600 hover:text-blue-700 text-sm font-medium">
                    Подробнее
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Interview Results Section -->
      <div v-if="interviewResults.length > 0" class="mt-8 bg-white rounded-xl shadow-md p-8 flex flex-row">
        <div class="flex flex-col">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">Результаты нейро-интервью</h3>

          <div class="flex flex-col gap-6">
            <div v-for="result in interviewResults" :key="result.interview.interview1_id "
              class="borderrounded-lg p-6 hover:shadow-md transition cursor-pointer" :class="[
                'border p-4 rounded-md',
                selectedInterview?.interview1_id === result.interview.interview1_id
                  ? 'border-blue-500'
                  : 'border-gray-300'
              ]" @click="selectedInterview = result.interview; showInterviewModal = true">
              <div class="flex items-start justify-between mb-4">
                <div>
                  <h4 class="font-semibold text-gray-800">{{ result.candidate.full_name }}</h4>
                  <p class="text-sm text-gray-500">
                    {{ result.interview.interview_date ? new
                    Date(result.interview.interview_date).toLocaleString('ru-RU')
                    : 'Ожидает прохождения' }}
                  </p>
                </div>
                <span :class="{
                'bg-green-100 text-green-700': result.interview.interview_date,
                'bg-yellow-100 text-yellow-700': !result.interview.interview_date,
              }" class="px-2 py-1 rounded-full text-xs font-medium">
                  {{ result.interview.interview_date ? 'Завершено' : 'Ожидает' }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <VacancyInterviewDetail v-if="showInterviewModal && selectedInterview" class=""
          :selectedInterview="selectedInterview" />
      </div>

    </main>

    <!-- Upload Result Modal -->
    <div v-if="showUploadResult" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showUploadResult = false">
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
                <div class="text-3xl font-bold text-green-600">{{ uploadResult.new_users }}</div>
                <div class="text-sm text-gray-600 mt-1">Новых</div>
              </div>
              <div class="bg-purple-50 rounded-lg p-4 text-center">
                <div class="text-3xl font-bold text-purple-600">{{ uploadResult.existing_users }}</div>
                <div class="text-sm text-gray-600 mt-1">Существующих</div>
              </div>
            </div>

            <!-- Message -->
            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
              <p class="text-green-800 font-medium">{{ uploadResult.message }}</p>
            </div>

            <!-- Candidates List -->
            <div>
              <h3 class="font-semibold text-gray-800 mb-3">Кандидаты:</h3>
              <div class="space-y-2 max-h-96 overflow-y-auto">
                <div v-for="(candidate, index) in uploadResult.created_candidates" :key="index"
                  class="border border-gray-200 rounded-lg p-4">
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <div class="font-medium text-gray-800">{{ candidate.full_name }}</div>
                      <div class="text-sm text-gray-600 mt-1">{{ candidate.email }}</div>
                      <div v-if="candidate.password" class="text-sm text-gray-500 mt-2">
                        <span class="font-medium">Логин:</span> {{ candidate.login }}<br>
                        <span class="font-medium">Пароль:</span> {{ candidate.password }}
                      </div>
                    </div>
                    <span :class="{
                      'bg-green-100 text-green-700': candidate.status === 'new',
                      'bg-blue-100 text-blue-700': candidate.status === 'existing',
                    }" class="px-2 py-1 rounded-full text-xs font-medium">
                      {{ candidate.status === 'new' ? 'Новый' : 'Существующий' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Errors -->
            <div v-if="uploadResult.errors > 0" class="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 class="font-medium text-red-800 mb-2">Ошибки ({{ uploadResult.errors }}):</h4>
              <div class="space-y-1">
                <div v-for="(error, index) in uploadResult.error_details" :key="index" class="text-sm text-red-600">
                  {{ error.resume }}: {{ error.error }}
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



    <!-- Edit Vacancy Modal -->
    <div v-if="showEditModal && vacancy"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
      @click.self="showEditModal = false">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Редактировать вакансию</h2>
            <button @click="showEditModal = false" class="text-gray-400 hover:text-gray-600 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="handleUpdateVacancy" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Название должности</label>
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
                class="flex-1 px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50">
                {{ updating ? 'Сохранение...' : 'Сохранить' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
