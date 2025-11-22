// src/stores/vacancy.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Vacancy, User, InterviewStage1 } from '@/types'
import { vacancyApi, interviewApi, resumeApi, userApi } from '@/services/api'

export const useVacancyStore = defineStore('vacancy', () => {
  const vacancies = ref<Vacancy[]>([])
  const currentVacancy = ref<Vacancy | null>(null)
  const candidates = ref<User[]>([])
  const interviews = ref<InterviewStage1[]>([])
  const loading = ref(false)

  const fetchVacancies = async () => {
    loading.value = true
    try {
      const { data } = await vacancyApi.getAll()
      vacancies.value = data
    } catch (error) {
      console.error('Failed to fetch vacancies:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchVacancyById = async (id: number) => {
    loading.value = true
    try {
      const { data } = await vacancyApi.getById(id)
      currentVacancy.value = data

      // Загружаем кандидатов если они есть
      if (data.candidate_ids && data.candidate_ids.length > 0) {
        await fetchCandidates(id)
      }
    } catch (error) {
      console.error('Failed to fetch vacancy:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const createVacancy = async (vacancyData: Partial<Vacancy>) => {
    try {
      const { data } = await vacancyApi.create(vacancyData)
      vacancies.value.push(data)
      return data
    } catch (error) {
      console.error('Failed to create vacancy:', error)
      throw error
    }
  }

  const updateVacancy = async (id: number, vacancyData: Partial<Vacancy>) => {
    try {
      const { data } = await vacancyApi.update(id, vacancyData)
      const index = vacancies.value.findIndex(v => v.vacancy_id === id)
      if (index !== -1) {
        vacancies.value[index] = data
      }
      currentVacancy.value = data
      return data
    } catch (error) {
      console.error('Failed to update vacancy:', error)
      throw error
    }
  }

  const deleteVacancy = async (id: number) => {
    try {
      await vacancyApi.delete(id)
      vacancies.value = vacancies.value.filter(v => v.vacancy_id !== id)
    } catch (error) {
      console.error('Failed to delete vacancy:', error)
      throw error
    }
  }

  const uploadResumes = async (vacancyId: number, zipFile: File) => {
    try {
      const { data } = await vacancyApi.uploadResumes(vacancyId, zipFile)
      // Обновляем текущую вакансию
      await fetchVacancyById(vacancyId)
      return data
    } catch (error) {
      console.error('Failed to upload resumes:', error)
      throw error
    }
  }

  const fetchCandidates = async (vacancyId: number) => {
    try {
      const { data } = await vacancyApi.getCandidates(vacancyId)
      candidates.value = data

      // Загружаем интервью для кандидатов
      const interviewPromises = data.map(c =>
        interviewApi.getByCandidate(c.user_id).catch(() => ({ data: [] }))
      )
      const interviewsData = await Promise.all(interviewPromises)
      interviews.value = interviewsData.flatMap(r => r.data)
    } catch (error) {
      console.error('Failed to fetch candidates:', error)
      throw error
    }
  }

  const inviteCandidates = async (vacancyId: number, candidateIds: number[]) => {
    try {
      const { data } = await interviewApi.invite(candidateIds, vacancyId)
      // Обновляем интервью
      await fetchCandidates(vacancyId)
      return data
    } catch (error) {
      console.error('Failed to invite candidates:', error)
      throw error
    }
  }

  const getCandidateInterview = (candidateId: number) => {
    return interviews.value.find(i =>
      i.candidate_id === candidateId &&
      i.vacancy_id === currentVacancy.value?.vacancy_id
    )
  }

  return {
    vacancies,
    currentVacancy,
    candidates,
    interviews,
    loading,
    fetchVacancies,
    fetchVacancyById,
    createVacancy,
    updateVacancy,
    deleteVacancy,
    uploadResumes,
    fetchCandidates,
    inviteCandidates,
    getCandidateInterview,
  }
})