// src/services/api.ts
import axios from 'axios'
import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
  Vacancy,
  Resume,
  UploadResumesResponse,
  InvitationResponse,
  VacancyWithQuestions,
  InterviewSubmitResponse,
  InterviewStage1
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

export const vacancyApi = {
  getAll: () =>
    api.get<Vacancy[]>('/vacancies'),

  getById: (id: number) =>
    api.get<Vacancy>(`/vacancies/${id}`),

  create: (data: Partial<Vacancy>) =>
    api.post<Vacancy>('/vacancies', data),

  update: (id: number, data: Partial<Vacancy>) =>
    api.put<Vacancy>(`/vacancies/${id}`, data),

  delete: (id: number) =>
    api.delete(`/vacancies/${id}`),

  uploadResumes: (vacancyId: number, zipFile: File) => {
    const formData = new FormData()
    formData.append('zip_file', zipFile)
    return api.post<UploadResumesResponse>(
      `/vacancies/${vacancyId}/upload_resumes`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  },

  getCandidates: (vacancyId: number) =>
    api.get<User[]>(`/vacancies/${vacancyId}/candidates`),

  getCandidatesStats: (vacancyId: number) =>
    api.get(`/vacancies/${vacancyId}/candidates/stats`),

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
  invite: (candidateIds: number[], vacancyId: number) => {
    const formData = new FormData()
    candidateIds.forEach(id => formData.append('candidate_ids', id.toString()))
    formData.append('vacancy_id', vacancyId.toString())
    return api.post<InvitationResponse>(
      '/interview/invite',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  },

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