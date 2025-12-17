<script setup lang="ts">
import { ref, computed } from 'vue'
import type { VacancyCreateWithCriteria, LanguageRequirement } from '@/types'

const props = defineProps<{
  candidatesCount: number
}>()

const emit = defineEmits<{
  close: []
  create: [vacancy: VacancyCreateWithCriteria]
}>()

const form = ref<VacancyCreateWithCriteria>({
  position_title: '',
  job_description: '',
  requirements: '',
  questions: [''],

  min_experience_years: 0,
  max_experience_years: undefined,
  min_age: undefined,
  max_age: undefined,
  education_required: false,
  education_level: undefined,
  required_technical_skills: [],
  optional_technical_skills: [],
  required_soft_skills: [],
  required_languages: [],
  min_salary: undefined,
  max_salary: undefined,

  weight_experience: 30,
  weight_technical_skills: 40,
  weight_soft_skills: 20,
  weight_languages: 10,
})

const currentTechnicalSkill = ref('')
const currentOptionalSkill = ref('')
const currentSoftSkill = ref('')

const weightError = computed(() => {
  const sum = form.value.weight_experience +
    form.value.weight_technical_skills +
    form.value.weight_soft_skills +
    form.value.weight_languages
  return sum !== 100 ? `Сумма весов: ${sum}% (должно быть 100%)` : null
})

const addTechnicalSkill = () => {
  if (currentTechnicalSkill.value.trim()) {
    form.value.required_technical_skills.push(currentTechnicalSkill.value.trim())
    currentTechnicalSkill.value = ''
  }
}

const addOptionalSkill = () => {
  if (currentOptionalSkill.value.trim()) {
    form.value.optional_technical_skills.push(currentOptionalSkill.value.trim())
    currentOptionalSkill.value = ''
  }
}

const addSoftSkill = () => {
  if (currentSoftSkill.value.trim()) {
    form.value.required_soft_skills.push(currentSoftSkill.value.trim())
    currentSoftSkill.value = ''
  }
}

const addLanguage = () => {
  form.value.required_languages.push({ language: '', min_level: 'B1' })
}

const removeLanguage = (index: number) => {
  form.value.required_languages.splice(index, 1)
}

const addQuestion = () => {
  form.value.questions?.push('')
}

const removeQuestion = (index: number) => {
  form.value.questions?.splice(index, 1)
}

const handleSubmit = () => {
  if (weightError.value) {
    alert(weightError.value)
    return
  }

  const cleanedQuestions = form.value.questions?.filter(q => q.trim()) || []

  emit('create', {
    ...form.value,
    questions: cleanedQuestions.length > 0 ? cleanedQuestions : undefined
  })
}
</script>

<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50"
    @click.self="emit('close')">
    <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <div class="p-8">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold text-gray-800">Создать вакансию с критериями</h2>
            <p class="text-sm text-gray-600 mt-1">
              Детерминированный отбор: система автоматически оценит {{ candidatesCount }} кандидатов
            </p>
          </div>
          <button @click="emit('close')" class="text-gray-400 hover:text-gray-600 transition">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Базовая информация -->
          <div class="border-b pb-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Базовая информация</h3>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Название должности *</label>
                <input v-model="form.position_title" type="text" required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Senior Backend Developer" />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Описание работы</label>
                <textarea v-model="form.job_description" rows="3"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Разработка высоконагруженных систем..."></textarea>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Требования (общее описание)</label>
                <textarea v-model="form.requirements" rows="2"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Опыт с микросервисами, высоконагруженными системами..."></textarea>
              </div>
            </div>
          </div>

          <!-- Критерии отбора -->
          <div class="border-b pb-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Критерии отбора</h3>

            <!-- Опыт работы -->
            <div class="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Минимальный опыт (лет)</label>
                <input v-model.number="form.min_experience_years" type="number" min="0" max="50"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Максимальный опыт (лет, опционально)</label>
                <input v-model.number="form.max_experience_years" type="number" min="0" max="50"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Не ограничено" />
              </div>
            </div>

            <!-- Возраст -->
            <div class="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Минимальный возраст</label>
                <input v-model.number="form.min_age" type="number" min="18" max="70"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Не ограничено" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Максимальный возраст</label>
                <input v-model.number="form.max_age" type="number" min="18" max="70"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Не ограничено" />
              </div>
            </div>

            <!-- Образование -->
            <div class="mb-4">
              <label class="flex items-center gap-2 cursor-pointer mb-2">
                <input v-model="form.education_required" type="checkbox" class="w-4 h-4 text-blue-600 rounded" />
                <span class="text-sm font-medium text-gray-700">Требуется высшее образование</span>
              </label>

              <select v-if="form.education_required" v-model="form.education_level"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option :value="undefined">Любой уровень</option>
                <option value="Бакалавр">Бакалавр</option>
                <option value="Магистр">Магистр</option>
                <option value="Специалист">Специалист</option>
              </select>
            </div>

            <!-- Технические навыки (обязательные) -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Обязательные технические навыки</label>
              <div class="flex gap-2 mb-2">
                <input v-model="currentTechnicalSkill" type="text" @keydown.enter.prevent="addTechnicalSkill"
                  class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Python, FastAPI, PostgreSQL..." />
                <button type="button" @click="addTechnicalSkill"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                  Добавить
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                <span v-for="(skill, index) in form.required_technical_skills" :key="index"
                  class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-2">
                  {{ skill }}
                  <button type="button" @click="form.required_technical_skills.splice(index, 1)"
                    class="text-blue-600 hover:text-blue-800">
                    ×
                  </button>
                </span>
              </div>
            </div>

            <!-- Технические навыки (желательные) -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Желательные технические навыки (бонус к оценке)
              </label>
              <div class="flex gap-2 mb-2">
                <input v-model="currentOptionalSkill" type="text" @keydown.enter.prevent="addOptionalSkill"
                  class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Docker, Kubernetes, Redis..." />
                <button type="button" @click="addOptionalSkill"
                  class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition">
                  Добавить
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                <span v-for="(skill, index) in form.optional_technical_skills" :key="index"
                  class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm flex items-center gap-2">
                  {{ skill }}
                  <button type="button" @click="form.optional_technical_skills.splice(index, 1)"
                    class="text-gray-600 hover:text-gray-800">
                    ×
                  </button>
                </span>
              </div>
            </div>

            <!-- Soft Skills -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Обязательные Soft Skills</label>
              <div class="flex gap-2 mb-2">
                <input v-model="currentSoftSkill" type="text" @keydown.enter.prevent="addSoftSkill"
                  class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Командная работа, Коммуникабельность..." />
                <button type="button" @click="addSoftSkill"
                  class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                  Добавить
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                <span v-for="(skill, index) in form.required_soft_skills" :key="index"
                  class="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center gap-2">
                  {{ skill }}
                  <button type="button" @click="form.required_soft_skills.splice(index, 1)"
                    class="text-purple-600 hover:text-purple-800">
                    ×
                  </button>
                </span>
              </div>
            </div>

            <!-- Языки -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Требуемые языки</label>
              <div class="space-y-2 mb-2">
                <div v-for="(lang, index) in form.required_languages" :key="index" class="flex gap-2">
                  <input v-model="lang.language" type="text"
                    class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Английский" />
                  <select v-model="lang.min_level"
                    class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                    <option value="C2">C2</option>
                  </select>
                  <button type="button" @click="removeLanguage(index)" class="px-3 text-red-600 hover:text-red-700">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <button type="button" @click="addLanguage"
                class="px-4 py-2 text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm">
                + Добавить язык
              </button>
            </div>

            <!-- Зарплата -->
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Минимальная зарплата (₽)</label>
                <input v-model.number="form.min_salary" type="number" min="0"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="150000" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Максимальная зарплата (₽)</label>
                <input v-model.number="form.max_salary" type="number" min="0"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="300000" />
              </div>
            </div>
          </div>

          <!-- Веса критериев -->
          <div class="border-b pb-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Веса критериев (должно быть 100%)</h3>

            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Опыт работы (%)</label>
                <input v-model.number="form.weight_experience" type="number" min="0" max="100"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Технические навыки (%)</label>
                <input v-model.number="form.weight_technical_skills" type="number" min="0" max="100"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Soft Skills (%)</label>
                <input v-model.number="form.weight_soft_skills" type="number" min="0" max="100"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Языки (%)</label>
                <input v-model.number="form.weight_languages" type="number" min="0" max="100"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>

            <div v-if="weightError" class="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {{ weightError }}
            </div>
          </div>

          <!-- Вопросы для интервью -->
          <div class="pb-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Вопросы для интервью</h3>
            <div class="space-y-3">
              <div v-for="(_, index) in form.questions" :key="index" class="flex gap-2">
                <input v-model="form.questions![index]" type="text"
                  class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  :placeholder="`Вопрос ${index + 1}`" />
                <button type="button" @click="removeQuestion(index)" class="px-3 text-red-600 hover:text-red-700">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <button type="button" @click="addQuestion"
              class="mt-3 px-4 py-2 text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm">
              + Добавить вопрос
            </button>
          </div>

          <!-- Info Alert -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex gap-3">
              <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h4 class="text-sm font-medium text-blue-900">Детерминированный анализ</h4>
                <p class="text-sm text-blue-800 mt-1">
                  Система использует математический алгоритм для оценки кандидатов.
                  AI используется только для парсинга резюме.
                </p>
              </div>
            </div>
          </div>

          <!-- Submit Buttons -->
          <div class="flex gap-3 pt-4">
            <button type="button" @click="emit('close')"
              class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium">
              Отмена
            </button>
            <button type="submit" :disabled="!!weightError"
              class="flex-1 px-6 py-3 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium disabled:opacity-50">
              Создать вакансию
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>