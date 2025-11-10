// src/services/api.ts

import axios, { type AxiosInstance } from 'axios';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  User,
  Vacancy,
  VacancyCreate,
  Resume,
  UploadResumesResponse,
  InterviewStage1,
  VacancyQuestion,
  InterviewSubmission,
  InterviewResult
} from '@/types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: 'http://localhost:8000/api/v1',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Interceptor для добавления токена
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Auth
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/register', data);
    return response.data;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/login', credentials);
    return response.data;
  }

  async getProfile(): Promise<User> {
    const response = await this.api.get<User>('/me');
    return response.data;
  }

  // Vacancies
  async getVacancies(openOnly = false): Promise<Vacancy[]> {
    const response = await this.api.get<Vacancy[]>('/vacancies', {
      params: { open_only: openOnly }
    });
    return response.data;
  }

  async getVacancy(vacancyId: number): Promise<Vacancy> {
    const response = await this.api.get<Vacancy>(`/vacancies/${vacancyId}`);
    return response.data;
  }

  async createVacancy(data: VacancyCreate): Promise<Vacancy> {
    const response = await this.api.post<Vacancy>('/vacancies', data);
    return response.data;
  }

  async updateVacancy(vacancyId: number, data: Partial<VacancyCreate>): Promise<Vacancy> {
    const response = await this.api.put<Vacancy>(`/vacancies/${vacancyId}`, data);
    return response.data;
  }

  async deleteVacancy(vacancyId: number): Promise<void> {
    await this.api.delete(`/vacancies/${vacancyId}`);
  }

  // Resumes
  async uploadResumes(vacancyId: number, zipFile: File): Promise<UploadResumesResponse> {
    const formData = new FormData();
    formData.append('zip_file', zipFile);

    const response = await this.api.post<UploadResumesResponse>(
      `/vacancies/${vacancyId}/upload_resumes`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  }

  async getResume(userId: number): Promise<Resume> {
    const response = await this.api.get<Resume>(`/resumes/user/${userId}`);
    return response.data;
  }

  async getMyResume(): Promise<Resume> {
    const response = await this.api.get<Resume>('/resumes/my');
    return response.data;
  }

  // Users
  async getUsers(role?: string): Promise<User[]> {
    const response = await this.api.get<User[]>('/users', {
      params: role ? { role } : {}
    });
    return response.data;
  }

  async getUser(userId: number): Promise<User> {
    const response = await this.api.get<User>(`/users/${userId}`);
    return response.data;
  }

  // Interviews
  async inviteCandidates(candidateIds: number[], vacancyId: number): Promise<any> {
    const formData = new FormData();
    candidateIds.forEach(id => formData.append('candidate_ids', id.toString()));
    formData.append('vacancy_id', vacancyId.toString());

    const response = await this.api.post('/interview/invite', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  async getInterviewQuestions(vacancyId: number): Promise<VacancyQuestion> {
    const response = await this.api.get<VacancyQuestion>(
      `/vacancies/${vacancyId}/interview`
    );
    return response.data;
  }
  
  async getVacancyInterview(vacancyId: number): Promise<Vacancy> {
    const response = await this.api.get(`/vacancies/${vacancyId}/interview`);
    return response.data;
  }

  async submitInterview(
    vacancyId: number,
    videoFile: Blob,
    textAnswers: string
  ): Promise<InterviewResult> {
    const formData = new FormData();
    formData.append('video_file', videoFile, 'interview.mp4');
    formData.append('text_answers', textAnswers);

    const response = await this.api.post<InterviewResult>(
      `/vacancies/${vacancyId}/submit_interview`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  }

  async getCandidateInterviews(candidateId: number): Promise<InterviewStage1[]> {
    const response = await this.api.get<InterviewStage1[]>(
      `/interviews/candidate/${candidateId}`
    );
    return response.data;
  }

  async getMyInterviews(): Promise<InterviewStage1[]> {
    const response = await this.api.get<InterviewStage1[]>('/interviews/my');
    return response.data;
  }
}

export const apiService = new ApiService();