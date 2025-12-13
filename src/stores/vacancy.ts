// src/stores/vacancy.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  Vacancy,
  VacancyMatch,
  VacancyMatchFilter,
  VacancyCreateExtended,
  InterviewStage1
} from '@/types'
import { vacancyApi, interviewApi } from '@/services/api'

export const useVacancyStore = defineStore('vacancy', () => {
  const vacancies = ref<Vacancy[]>([])
  const currentVacancy = ref<Vacancy | null>(null)
  const matches = ref<VacancyMatch[]>([])
  const interviews = ref<InterviewStage1[]>([])
  const loading = ref(false)
  const matchesLoading = ref(false)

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
    } catch (error) {
      console.error('Failed to fetch vacancy:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const createVacancyWithMatching = async (vacancyData: VacancyCreateExtended) => {
    loading.value = true
    try {
      const { data } = await vacancyApi.createWithMatching(vacancyData)

      // Обновляем список вакансий
      await fetchVacancies()

      return data
    } catch (error) {
      console.error('Failed to create vacancy:', error)
      throw error
    } finally {
      loading.value = false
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

  const fetchFilteredMatches = async (
    vacancyId: number,
    filters: VacancyMatchFilter = {}
  ) => {
    matchesLoading.value = true
    try {
      const { data } = await vacancyApi.getFilteredCandidates(vacancyId, filters)
      matches.value = data

      // Загружаем интервью для приглашенных кандидатов
      const invitedCandidates = data.filter(m => m.is_invited === 1)
      if (invitedCandidates.length > 0) {
        await fetchInterviewsForCandidates(invitedCandidates.map(m => m.candidate_id))
      }
    } catch (error) {
      console.error('Failed to fetch matches:', error)
      throw error
    } finally {
      matchesLoading.value = false
    }
  }

  const fetchInterviewsForCandidates = async (candidateIds: number[]) => {
    try {
      const promises = candidateIds.map(id =>
        interviewApi.getByCandidate(id).catch(() => ({ data: [] }))
      )
      const results = await Promise.all(promises)
      interviews.value = results.flatMap(r => r.data)
    } catch (error) {
      console.error('Failed to fetch interviews:', error)
    }
  }

  const rejectCandidate = async (
    vacancyId: number,
    candidateId: number,
    reason?: string
  ) => {
    try {
      await vacancyApi.rejectCandidate(vacancyId, candidateId, reason)

      // Обновляем локальное состояние
      const match = matches.value.find(m =>
        m.vacancy_id === vacancyId && m.candidate_id === candidateId
      )
      if (match) {
        match.is_rejected = 1
      }
    } catch (error) {
      console.error('Failed to reject candidate:', error)
      throw error
    }
  }

  const inviteSelectedCandidates = async (
    vacancyId: number,
    candidateIds: number[]
  ) => {
    try {
      console.log('жопа хуй')
      const { data } = await vacancyApi.inviteSelected(vacancyId, candidateIds)
      // Обновляем локальное состояние
      candidateIds.forEach(candidateId => {
        const match = matches.value.find(m =>
          m.vacancy_id === vacancyId && m.candidate_id === candidateId
        )
        if (match) {
          match.is_invited = 1
        }
      })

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

  const getCandidateMatch = (candidateId: number) => {
    return matches.value.find(m => m.candidate_id === candidateId)
  }

  return {
    vacancies,
    currentVacancy,
    matches,
    interviews,
    loading,
    matchesLoading,
    fetchVacancies,
    fetchVacancyById,
    createVacancyWithMatching,
    updateVacancy,
    deleteVacancy,
    fetchFilteredMatches,
    rejectCandidate,
    inviteSelectedCandidates,
    getCandidateInterview,
    getCandidateMatch,
  }
})