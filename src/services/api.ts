// src/services/api.ts
import axios from 'axios'
import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
  Vacancy,
  Resume,
  VacancyWithQuestions,
  InterviewSubmitResponse,
  InterviewStage1,
  BulkUploadResponse,
  VacancyMatchResponse,
  VacancyMatchFilter,
  VacancyCreateWithCriteria,
  VacancyCreateWithMatchingResponse
} from '@/types'

const BASE_URL = 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Добавляем токен к каждому запросу
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<TokenResponse>('/login', data),

  register: (data: RegisterRequest) =>
    api.post<TokenResponse>('/register', data),

  getProfile: () =>
    api.get<User>('/me'),
}

export const hrApi = {
  // НОВЫЙ: Массовая загрузка резюме в базу HR
  bulkUploadResumes: (zipFile: File) => {
    const formData = new FormData()
    formData.append('zip_file', zipFile)
    return api.post<BulkUploadResponse>(
      '/hr/candidates/bulk_upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  },
}

export const vacancyApi = {
  getAll: () =>
    api.get<Vacancy[]>('/vacancies'),

  getById: (id: number) =>
    api.get<Vacancy>(`/vacancies/${id}`),

  // НОВЫЙ: Создание вакансии с критериями и автоматическим анализом
  createWithCriteria: (data: VacancyCreateWithCriteria) =>
    api.post<VacancyCreateWithMatchingResponse>('/vacancies/with-criteria', data),

  update: (id: number, data: Partial<Vacancy>) =>
    api.put<Vacancy>(`/vacancies/${id}`, data),

  delete: (id: number) =>
    api.delete(`/vacancies/${id}`),

  // НОВЫЙ: Получение отфильтрованных кандидатов
  getFilteredCandidates: (vacancyId: number, filters: VacancyMatchFilter) =>
    api.get<VacancyMatchResponse[]>(
      `/vacancies/${vacancyId}/candidates/filtered`,
      { params: filters }
    ),

  // НОВЫЙ: Отклонение кандидата
  rejectCandidate: (vacancyId: number, candidateId: number, reason?: string) =>
    api.post(`/vacancies/${vacancyId}/reject_candidate`, {
      candidate_id: candidateId,
      reason
    }),

  // НОВЫЙ: Приглашение отобранных кандидатов
  inviteSelected: (vacancyId: number, candidateIds: number[]) =>
    api.post(`/vacancies/${vacancyId}/invite_selected`, candidateIds),

  getInterviewQuestions: (vacancyId: number) =>
    api.get<VacancyWithQuestions>(`/vacancies/${vacancyId}/interview`),

  submitInterview: (vacancyId: number, videoFile: File, textAnswers: string) => {
    const formData = new FormData()
    formData.append('video_file', videoFile)
    formData.append('text_answers', textAnswers)
    return api.post<InterviewSubmitResponse>(
      `/vacancies/${vacancyId}/submit_interview`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  },
}

export const interviewApi = {
  getMy: () =>
    api.get<InterviewStage1[]>('/interviews/my'),

  getByCandidate: (candidateId: number) =>
    api.get<InterviewStage1[]>(`/interviews/candidate/${candidateId}`),
}

export const resumeApi = {
  getMy: () =>
    api.get<Resume>('/resumes/my'),

  getByUserId: (userId: number) =>
    api.get<Resume>(`/resumes/user/${userId}`),

  create: (data: Partial<Resume>) =>
    api.post<Resume>('/resumes', data),

  updateMy: (data: Partial<Resume>) =>
    api.put<Resume>('/resumes/my', data),
}

export const userApi = {
  getAll: (role?: string) => {
    const params = role ? { role } : {}
    return api.get<User[]>('/users', { params })
  },

  getById: (id: number) =>
    api.get<User>(`/users/${id}`),
}

export default api