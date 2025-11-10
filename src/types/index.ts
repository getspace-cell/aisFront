// src/types/index.ts

export const UserRole = {
  HR: 'HR',
  CANDIDATE: 'Кандидат'
} as const

export type UserRole = typeof UserRole[keyof typeof UserRole]

export const VacancyStatus = {
  OPEN: 'Открыта',
  CLOSED: 'Закрыта',
  ON_HOLD: 'На паузе'
} as const

export type VacancyStatus = typeof VacancyStatus[keyof typeof VacancyStatus]

export interface User {
  user_id: number;
  login: string;
  email: string;
  full_name: string;
  role: UserRole;
  registration_date: string;
}

export interface LoginCredentials {
  login: string;
  password: string;
}

export interface RegisterData {
  login: string;
  password: string;
  email: string;
  full_name: string;
  role: UserRole;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  role: string;
  full_name: string;
}

export interface Vacancy {
  vacancy_id: number;
  hr_id: number;
  position_title: string;
  job_description: string | null;
  requirements: string | null;
  questions: string[] | null;
  status: VacancyStatus;
  created_at: string;
}

export interface VacancyCreate {
  position_title: string;
  job_description?: string;
  requirements?: string;
  questions?: string[];
}

export interface Resume {
  resume_id: number;
  user_id: number;
  birth_date: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  education: string | null;
  work_experience: string | null;
  skills: string | null;
  created_at: string;
}

export interface Candidate {
  user_id: number;
  full_name: string;
  email: string;
  login: string;
  password?: string;
}

export interface UploadResumesResponse {
  message: string;
  created_candidates: Candidate[];
  total_processed: number;
}

export interface InterviewStage1 {
  interview1_id: number;
  candidate_id: number;
  hr_id: number;
  vacancy_id: number;
  interview_date: string;
  soft_skills_score: number | null;
  confidence_score: number | null;
  created_at: string;
  questions?: string;
  candidate_answers?: string;
  video_path?: string;
  audio_path?: string;
}

export interface InterviewStage2 {
  interview2_id: number;
  candidate_id: number;
  hr_id: number;
  interview1_id: number;
  vacancy_id: number;
  interview_date: string;
  hard_skills_score: number | null;
  created_at: string;
}

export interface CandidateWithResume {
  candidate: Candidate;
  resume: Resume | null;
  interviews: InterviewStage1[];
}

export interface VacancyQuestion {
  position_title: string;
  job_description: string | null;
  requirements: string | null;
  questions: string[];
}

export interface InterviewSubmission {
  vacancy_id: number;
  text_answers: string;
}

export interface InterviewResult {
  interview1_id: number;
  soft_skills_score: number;
  confidence_score: number;
  message: string;
}

export interface CandidateFilters {
  minExperience?: number;
  maxExperience?: number;
  minAge?: number;
  maxAge?: number;
  skills?: string[];
  searchQuery?: string;
}