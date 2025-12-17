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

// НОВАЯ структура вакансии с критериями
export interface Vacancy {
  vacancy_id: number
  hr_id: number
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]
  status: VacancyStatus
  created_at: string

  // НОВЫЕ ПОЛЯ - критерии отбора
  min_experience_years?: number
  max_experience_years?: number
  min_age?: number
  max_age?: number
  education_required?: number // 0 или 1
  education_level?: string
  required_technical_skills?: string[]
  optional_technical_skills?: string[]
  required_soft_skills?: string[]
  required_languages?: Array<{ language: string; min_level: string }>
  min_salary?: number
  max_salary?: number

  // Веса для расчета скора
  weight_experience?: number
  weight_technical_skills?: number
  weight_soft_skills?: number
  weight_languages?: number
}

// НОВАЯ структура соответствия
export interface VacancyMatch {
  match_id: number
  vacancy_id: number
  candidate_id: number
  candidate_name: string

  // Детальные оценки (0-100)
  overall_score: number
  experience_score: number
  technical_skills_score: number
  soft_skills_score: number
  language_score: number
  education_score: number
  age_score: number

  // Детали совпадений
  matched_technical_skills?: string[]
  missing_technical_skills?: string[]
  matched_soft_skills?: string[]
  matched_languages?: string[]

  // AI-анализ (для справки)
  ai_summary?: string
  ai_strengths?: string[]
  ai_weaknesses?: string[]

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

// НОВЫЙ интерфейс для создания вакансии с критериями
export interface LanguageRequirement {
  language: string
  min_level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
}

export interface VacancyCreateWithCriteria {
  // Базовая информация
  position_title: string
  job_description?: string
  requirements?: string
  questions?: string[]

  // Критерии отбора
  min_experience_years: number
  max_experience_years?: number
  min_age?: number
  max_age?: number
  education_required: boolean
  education_level?: string
  required_technical_skills: string[]
  optional_technical_skills: string[]
  required_soft_skills: string[]
  required_languages: LanguageRequirement[]
  min_salary?: number
  max_salary?: number

  // Веса (опционально)
  weight_experience?: number
  weight_technical_skills?: number
  weight_soft_skills?: number
  weight_languages?: number
}

export interface VacancyCreateWithMatchingResponse {
  vacancy_id: number
  position_title: string
  message: string
  total_candidates: number
  matches_created: number
  algorithm: string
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