export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type InformationSourceType = 
  | 'VERIFIED FACT' 
  | 'STUDENT-REPORTED' 
  | 'TEACHER-OBSERVED' 
  | 'AI-GENERATED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  institutionId: string;
  avatarUrl?: string;
  studentId?: string; // Associated student profile ID (for student/parent)
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  address: string;
  contactEmail: string;
  llmProvider: 'gemini' | 'ollama';
  ollamaBaseUrl?: string;
  ollamaModel?: string;
  dataRetentionDays: number;
}

export interface Student {
  id: string;
  userId: string;
  studentIdNumber: string;
  firstName: string;
  lastName: string;
  gradeLevel: string;
  dateOfBirth: string;
  enrollmentDate: string;
  institutionId: string;
  institutionName?: string;
  currentGpa: number;
  attendanceRate: number;
  guardianName?: string;
  guardianEmail?: string;
  profileSharingConsent: boolean;
  avatarUrl?: string;
  bio?: string;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  subject: string;
  assessmentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  term: string;
  gradeLevel: string;
  assessmentDate: string;
  sourceInstitution: string;
  verificationStatus: InformationSourceType;
  notes?: string;
}

export interface StudentInterest {
  id: string;
  studentId: string;
  category: string;
  interestName: string;
  proficiencyLevel: 'Exploring' | 'Intermediate' | 'Passionate' | 'Advanced';
  source: InformationSourceType;
  addedDate: string;
}

export interface SkillRecord {
  id: string;
  studentId: string;
  skillName: string;
  category: string;
  source: InformationSourceType;
  evidenceTitle?: string;
  evidenceUrl?: string;
  verifiedByTeacherId?: string;
  verifiedTeacherName?: string;
  verifiedAt?: string;
  status: 'verified' | 'pending' | 'self_reported';
}

export interface StudentActivity {
  id: string;
  studentId: string;
  title: string;
  category: string;
  roleOrAchievement: string;
  startDate: string;
  endDate?: string;
  description: string;
  verificationStatus: InformationSourceType;
}

export interface StudentReflection {
  id: string;
  studentId: string;
  date: string;
  whatLearned: string;
  whatDifficult: string;
  whatEnjoyed: string;
  whatCompleted: string;
  skillToImprove: string;
  nextGoal: string;
  tags: string[];
  isPrivate: boolean;
  aiObservation?: string;
}

export interface DevelopmentGoal {
  id: string;
  studentId: string;
  title: string;
  category: string;
  targetDate: string;
  status: 'in_progress' | 'completed' | 'paused';
  progressPercent: number;
  linkedSkills: string[];
}

export interface RecommendationScoreBreakdown {
  goalAlignment: number;
  interestAlignment: number;
  skillAlignment: number;
  devGoalAlignment: number;
}

export interface Recommendation {
  id: string;
  studentId: string;
  title: string;
  category: string;
  reason: string;
  supportingEvidence: string[];
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  expectedOutcome: string;
  suggestedNextStep: string;
  score: number;
  scoreBreakdown: RecommendationScoreBreakdown;
  feedbackStatus: 'pending' | 'useful' | 'not_useful' | 'completed' | 'needs_review';
}

export interface ProfileTransferRequest {
  id: string;
  studentId: string;
  studentName: string;
  sourceInstitutionId: string;
  sourceInstitutionName: string;
  receivingInstitutionId: string;
  receivingInstitutionName: string;
  requestedByUserId: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  requestDate: string;
  approvedDate?: string;
  transferToken: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  institutionId: string;
  userId: string;
  userEmail: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  groundingSources?: Array<{ title: string; url: string }>;
  toolCalled?: string;
  audioBase64?: string;
}
