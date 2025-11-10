<!-- src/components/CreateVacancyModal.vue -->
<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        @click.self="closeModal">
        <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b flex items-center justify-between">
            <h2 class="text-2xl font-bold text-gray-800">Создать вакансию</h2>
            <button @click="closeModal" class="text-gray-500 hover:text-gray-700 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Название должности *
              </label>
              <input v-model="formData.position_title" type="text" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Senior Python Developer" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Описание работы
              </label>
              <textarea v-model="formData.job_description" rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                placeholder="Описание обязанностей..." />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Требования
              </label>
              <textarea v-model="formData.requirements" rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                placeholder="Python 3.9+, FastAPI, PostgreSQL..." />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Вопросы для собеседования
              </label>
              <div class="space-y-2">
                <div v-for="(question, index) in formData.questions" :key="index" class="flex gap-2">
                  <input v-model="formData.questions[index]" type="text"
                    class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    :placeholder="`Вопрос ${index + 1}`" />
                  <button v-if="formData.questions.length > 1" type="button" @click="removeQuestion(index)"
                    class="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              <button type="button" @click="addQuestion"
                class="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors">
                + Добавить вопрос
              </button>
            </div>

            <div v-if="error" class="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              {{ error }}
            </div>

            <div class="flex gap-3 pt-4">
              <button type="button" @click="closeModal"
                class="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Отмена
              </button>
              <button type="submit" :disabled="isSubmitting"
                class="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <span v-if="isSubmitting">Создание...</span>
                <span v-else>Создать</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useVacancyStore } from '@/stores/vacancyStore'
import type { VacancyCreate } from '@/types'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  'update:show': [value: boolean]
  created: []
}>()

const vacancyStore = useVacancyStore()

const formData = ref<VacancyCreate>({
  position_title: '',
  job_description: '',
  requirements: '',
  questions: ['']
})

const isSubmitting = ref(false)
const error = ref<string | null>(null)

const addQuestion = () => {
  formData.value.questions?.push('')
}

const removeQuestion = (index: number) => {
  formData.value.questions?.splice(index, 1)
}

const closeModal = () => {
  emit('update:show', false)
}

const handleSubmit = async () => {
  isSubmitting.value = true
  error.value = null

  try {
    const dataToSubmit = {
      ...formData.value,
      questions: formData.value.questions?.filter(q => q.trim())
    }

    await vacancyStore.createVacancy(dataToSubmit)

    emit('created')
    closeModal()
    resetForm()
  } catch (e: any) {
    error.value = e.message || 'Ошибка при создании вакансии'
  } finally {
    isSubmitting.value = false
  }
}

const resetForm = () => {
  formData.value = {
    position_title: '',
    job_description: '',
    requirements: '',
    questions: ['']
  }
}

watch(() => props.show, (newVal) => {
  if (!newVal) {
    resetForm()
    error.value = null
  }
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active>div,
.modal-leave-active>div {
  transition: transform 0.3s ease;
}

.modal-enter-from>div,
.modal-leave-to>div {
  transform: scale(0.9);
}
</style>