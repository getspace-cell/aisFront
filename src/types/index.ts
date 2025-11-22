// src/types/index.ts

export type UserRole = 'HR' | 'Кандидат'
export type VacancyStatus = 'Открыта' | 'Закрыта' | 'На паузе'

export interface User {
  user_id: number
  login: string
  email: string
  full_name: string
  role: UserRole
  registration_date: string
}

export interface Resume {
  resume_id: number
  user_id: number
  birth_date?: string
  contact_phone?: string
  contact_email?: string
  education?: string
  work_experience?: string
  skills?: string
  created_at: string
}

export interface Vacancy {
  vacancy_id: number
  hr_id: number
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]
  candidate_ids?: number[]
  status: VacancyStatus
  created_at: string
}

export interface InterviewStage1 {
  interview1_id: number
  candidate_id: number
  hr_id: number
  vacancy_id: number
  interview_date?: string
  questions?: string
  candidate_answers?: string
  video_path?: string
  audio_path?: string
  soft_skills_score?: number
  confidence_score?: number
  created_at: string
}

export interface CandidateWithResume {
  user: User
  resume?: Resume
  interview?: InterviewStage1
}

export interface LoginRequest {
  login: string
  password: string
}

export interface RegisterRequest {
  login: string
  password: string
  email: string
  full_name: string
  role: UserRole
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user_id: number
  role: string
  full_name: string
}

export interface UploadResumesResponse {
  message: string
  created_candidates: Array<{
    user_id: number
    full_name: string
    email: string
    login: string
    password?: string
    status: 'new' | 'existing'
  }>
  total_processed: number
  new_users: number
  existing_users: number
  errors: number
  error_details?: Array<{ resume: string; error: string }>
}

export interface InvitationResponse {
  message: string
  total_invited: number
  successful_invites: number
  failed_invites: number
  failed_emails: string[]
  created_interviews: number
  interview_ids: number[]
}

export interface VacancyWithQuestions {
  vacancy_id: number
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]
}

export interface InterviewSubmitResponse {
  interview1_id: number
  soft_skills_score: number
  confidence_score: number
  message: string
}