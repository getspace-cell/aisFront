// src/stores/vacancyStore.ts

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiService } from '@/services/api'
import type { Vacancy, VacancyCreate, CandidateWithResume } from '@/types'

export const useVacancyStore = defineStore('vacancy', () => {
  const vacancies = ref<Vacancy[]>([])
  const currentVacancy = ref<Vacancy | null>(null)
  const candidates = ref<CandidateWithResume[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function fetchVacancies(openOnly = false) {
    try {
      isLoading.value = true
      error.value = null
      vacancies.value = await apiService.getVacancies(openOnly)
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка загрузки вакансий'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchVacancy(vacancyId: number) {
    try {
      isLoading.value = true
      error.value = null
      currentVacancy.value = await apiService.getVacancy(vacancyId)
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка загрузки вакансии'
    } finally {
      isLoading.value = false
    }
  }

  async function createVacancy(data: VacancyCreate) {
    try {
      isLoading.value = true
      error.value = null
      const vacancy = await apiService.createVacancy(data)
      vacancies.value.unshift(vacancy)
      return vacancy
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка создания вакансии'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function updateVacancy(vacancyId: number, data: Partial<VacancyCreate>) {
    try {
      isLoading.value = true
      error.value = null
      const vacancy = await apiService.updateVacancy(vacancyId, data)

      const index = vacancies.value.findIndex(v => v.vacancy_id === vacancyId)
      if (index !== -1) {
        vacancies.value[index] = vacancy
      }

      if (currentVacancy.value?.vacancy_id === vacancyId) {
        currentVacancy.value = vacancy
      }

      return vacancy
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка обновления вакансии'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function deleteVacancy(vacancyId: number) {
    try {
      isLoading.value = true
      error.value = null
      await apiService.deleteVacancy(vacancyId)
      vacancies.value = vacancies.value.filter(v => v.vacancy_id !== vacancyId)
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка удаления вакансии'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function uploadResumes(vacancyId: number, zipFile: File) {
    try {
      isLoading.value = true
      error.value = null
      const response = await apiService.uploadResumes(vacancyId, zipFile)

      // Загружаем информацию о кандидатах и их резюме
      const candidatesWithResume: CandidateWithResume[] = []

      for (const candidate of response.created_candidates) {
        try {
          const resume = await apiService.getResume(candidate.user_id)
          const interviews = await apiService.getCandidateInterviews(candidate.user_id)

          candidatesWithResume.push({
            candidate,
            resume,
            interviews
          })
        } catch {
          candidatesWithResume.push({
            candidate,
            resume: null,
            interviews: []
          })
        }
      }

      candidates.value = candidatesWithResume
      return response
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка загрузки резюме'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function inviteCandidates(candidateIds: number[], vacancyId: number) {
    try {
      isLoading.value = true
      error.value = null
      const response = await apiService.inviteCandidates(candidateIds, vacancyId)
      return response
    } catch (e: any) {
      error.value = e.response?.data?.detail || 'Ошибка отправки приглашений'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  function clearCandidates() {
    candidates.value = []
  }

  return {
    vacancies,
    currentVacancy,
    candidates,
    isLoading,
    error,
    fetchVacancies,
    fetchVacancy,
    createVacancy,
    updateVacancy,
    deleteVacancy,
    uploadResumes,
    inviteCandidates,
    clearCandidates
  }
})