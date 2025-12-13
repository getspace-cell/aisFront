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
  hr_id?: number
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

  // Расширенные поля
  technical_skills?: string[]
  soft_skills?: string[]
  languages?: Array<{ language: string; level: string }>
  certifications?: string[]
  projects?: Array<{ name: string; description: string; technologies: string[] }>
  desired_position?: string
  desired_salary?: number
  experience_years?: number

  ai_summary?: string
  ai_strengths?: string[]
  ai_weaknesses?: string[]

  created_at: string
}

export interface Vacancy {
  vacancy_id: number
  hr_id: number
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]

  // НОВЫЕ поля
  required_technical_skills?: string[]
  optional_technical_skills?: string[]
  required_soft_skills?: string[]
  required_experience_years?: number
  required_languages?: Array<{ language: string; level: string }>
  salary_range?: { min: number; max: number }

  status: VacancyStatus
  created_at: string
}

export interface VacancyMatch {
  match_id: number
  vacancy_id: number
  candidate_id: number
  candidate_name: string

  overall_score: number
  technical_match_score?: number
  experience_match_score?: number
  soft_skills_match_score?: number

  matched_skills?: string[]
  missing_skills?: string[]
  ai_recommendation?: string
  ai_pros?: string[]
  ai_cons?: string[]

  is_invited: number
  is_rejected: number

  created_at: string
}

export interface VacancyMatchResponse extends VacancyMatch { }

export interface VacancyMatchFilter {
  min_overall_score?: number
  min_technical_score?: number
  min_experience_score?: number
  required_skills?: string[]
  hide_rejected?: boolean
  hide_invited?: boolean
  sort_by?: string
  sort_desc?: boolean
}

export interface VacancyCreateExtended {
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]
}

export interface VacancyCreateWithMatchingResponse {
  vacancy_id: number
  position_title: string
  message: string
  total_candidates: number
  matches_created: number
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

export interface BulkUploadResponse {
  message: string
  total_processed: number
  successful: number
  failed: number
  candidates: Array<{
    user_id: number
    full_name: string
    email: string
    desired_position?: string
    experience_years?: number
  }>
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