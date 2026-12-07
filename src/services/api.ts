import { User, Student, AcademicRecord, SkillRecord, StudentInterest, StudentReflection, DevelopmentGoal, Recommendation, ProfileTransferRequest, AuditLog, AppNotification, ChatMessage } from '../types/index.ts';

const TOKEN_KEY = 'edusphere_token';
const USER_KEY = 'edusphere_user';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  const data = localStorage.getItem(USER_KEY);
  return data ? JSON.parse(data) : null;
}

export function setAuthSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ error: 'Network request failed' }));
    throw new Error(errorBody.error || `HTTP error ${response.status}`);
  }

  // Handle file downloads
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('text/csv')) {
    return (await response.text()) as unknown as T;
  }

  return response.json();
}

export const api = {
  // Auth
  async login(email: string, password: string):Promise<{ token: string; user: User }> {
    const res = await request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthSession(res.token, res.user);
    return res;
  },

  async register(data: any): Promise<{ token: string; user: User }> {
    const res = await request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setAuthSession(res.token, res.user);
    return res;
  },

  async getMe(): Promise<{ user: User; student?: Student; institution?: any }> {
    return request<{ user: User; student?: Student; institution?: any }>('/api/auth/me');
  },

  async resetSeedData(): Promise<{ message: string }> {
    return request<{ message: string }>('/api/auth/seed-reset', { method: 'POST' });
  },

  // Students
  async getStudents(): Promise<Student[]> {
    return request<Student[]>('/api/students');
  },

  async getStudentProfile(studentId: string): Promise<any> {
    return request<any>(`/api/students/${studentId}`);
  },

  async createStudent(data: Partial<Student>): Promise<Student> {
    return request<Student>('/api/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Academics
  async getAcademics(studentId?: string): Promise<AcademicRecord[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<AcademicRecord[]>(`/api/academics${q}`);
  },

  async addAcademicRecord(data: Partial<AcademicRecord>): Promise<AcademicRecord> {
    return request<AcademicRecord>('/api/academics', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteAcademicRecord(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/academics/${id}`, { method: 'DELETE' });
  },

  async getAcademicTrends(studentId?: string): Promise<any> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<any>(`/api/academics/trends${q}`);
  },

  // Reflections
  async getReflections(studentId?: string): Promise<StudentReflection[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<StudentReflection[]>(`/api/reflections${q}`);
  },

  async addReflection(data: Partial<StudentReflection>): Promise<StudentReflection> {
    return request<StudentReflection>('/api/reflections', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteReflection(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/reflections/${id}`, { method: 'DELETE' });
  },

  // Skills
  async getSkills(studentId?: string): Promise<SkillRecord[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<SkillRecord[]>(`/api/skills${q}`);
  },

  async addSkill(data: Partial<SkillRecord>): Promise<SkillRecord> {
    return request<SkillRecord>('/api/skills', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async verifySkill(skillId: string): Promise<SkillRecord> {
    return request<SkillRecord>(`/api/skills/${skillId}/verify`, { method: 'PUT' });
  },

  // Interests & Goals
  async getInterests(studentId?: string): Promise<StudentInterest[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<StudentInterest[]>(`/api/interests${q}`);
  },

  async addInterest(data: Partial<StudentInterest>): Promise<StudentInterest> {
    return request<StudentInterest>('/api/interests', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getGoals(studentId?: string): Promise<DevelopmentGoal[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<DevelopmentGoal[]>(`/api/goals${q}`);
  },

  async addGoal(data: Partial<DevelopmentGoal>): Promise<DevelopmentGoal> {
    return request<DevelopmentGoal>('/api/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateGoal(id: string, updates: Partial<DevelopmentGoal>): Promise<DevelopmentGoal> {
    return request<DevelopmentGoal>(`/api/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Recommendations
  async getRecommendations(studentId?: string): Promise<Recommendation[]> {
    const q = studentId ? `?studentId=${studentId}` : '';
    return request<Recommendation[]>(`/api/recommendations${q}`);
  },

  async submitRecommendationFeedback(id: string, feedbackStatus: string): Promise<any> {
    return request<any>(`/api/recommendations/${id}/feedback`, {
      method: 'PUT',
      body: JSON.stringify({ feedbackStatus }),
    });
  },

  // AI & Audio
  async chatWithAI(studentId: string, message: string, enableSearch = true): Promise<any> {
    return request<any>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ studentId, message, enableSearch }),
    });
  },

  async textToSpeech(text: string): Promise<{ audioBase64: string; format: string }> {
    return request<{ audioBase64: string; format: string }>('/api/tts', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  },

  // Import / Export
  async previewCSV(csvText: string, studentId: string): Promise<any> {
    return request<any>('/api/import/csv-preview', {
      method: 'POST',
      body: JSON.stringify({ csvText, studentId }),
    });
  },

  async commitCSV(studentId: string, validRows: any[]): Promise<any> {
    return request<any>('/api/import/csv-commit', {
      method: 'POST',
      body: JSON.stringify({ studentId, validRows }),
    });
  },

  async exportCSV(studentId: string): Promise<string> {
    return request<string>(`/api/export/csv?studentId=${studentId}`);
  },

  async exportJSON(studentId: string): Promise<any> {
    return request<any>(`/api/export/json?studentId=${studentId}`);
  },

  // Transfers
  async getTransfers(): Promise<ProfileTransferRequest[]> {
    return request<ProfileTransferRequest[]>('/api/transfers');
  },

  async requestTransfer(data: { studentId: string; receivingInstitutionId: string; notes?: string }): Promise<ProfileTransferRequest> {
    return request<ProfileTransferRequest>('/api/transfers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateTransferStatus(id: string, status: 'approved' | 'rejected'): Promise<ProfileTransferRequest> {
    return request<ProfileTransferRequest>(`/api/transfers/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // Admin & Audit
  async getAuditLogs(): Promise<AuditLog[]> {
    return request<AuditLog[]>('/api/audit');
  },

  async getNotifications(): Promise<AppNotification[]> {
    return request<AppNotification[]>('/api/notifications');
  },

  async markNotificationRead(id: string): Promise<any> {
    return request<any>(`/api/notifications/${id}/read`, { method: 'PUT' });
  },

  async getInstitutionSettings(): Promise<any> {
    return request<any>('/api/admin/institution');
  },

  async updateInstitutionSettings(settings: any): Promise<any> {
    return request<any>('/api/admin/institution', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  async getAdminUsers(): Promise<User[]> {
    return request<User[]>('/api/admin/users');
  },
};
