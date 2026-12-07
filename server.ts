import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  getDatabase,
  saveDatabase,
  initDatabase,
} from './src/server/db.ts';
import {
  requireAuth,
  requireRole,
  signToken,
  canAccessStudent,
  AuthenticatedRequest,
} from './src/server/auth.ts';
import {
  handleAIChat,
  generateSpeechTTS,
  executeGroundedTool,
} from './src/server/gemini.ts';
import {
  generateActivityRecommendationsForStudent,
} from './src/server/recommendations.ts';
import {
  User,
  AcademicRecord,
  SkillRecord,
  StudentInterest,
  StudentReflection,
  DevelopmentGoal,
  ProfileTransferRequest,
  AuditLog,
  AppNotification,
} from './src/types/index.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  const db = getDatabase();
  res.json({
    status: 'ok',
    service: 'EduSphere AI Backend Engine',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    institutionCount: db.institutions.length,
    studentCount: db.students.length,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const db = getDatabase();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const hash = db.passwordHashes[user.id];
  if (!hash || !bcrypt.compareSync(password, hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken(user);
  res.json({ token, user });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { email, password, fullName, role, institutionId, studentIdNumber } = req.body;
  if (!email || !password || !fullName || !role) {
    res.status(400).json({ error: 'Missing required registration fields.' });
    return;
  }

  const db = getDatabase();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    res.status(400).json({ error: 'An account with this email already exists.' });
    return;
  }

  const targetInstId = institutionId || db.institutions[0].id;
  const newUserId = `usr-${Date.now()}`;
  let associatedStudentId: string | undefined = undefined;

  // If registering as a student, create a student profile
  if (role === 'student') {
    associatedStudentId = `stu-${Date.now()}`;
    const [firstName, ...lastNames] = fullName.trim().split(' ');
    db.students.push({
      id: associatedStudentId,
      userId: newUserId,
      studentIdNumber: studentIdNumber || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      firstName: firstName || 'Student',
      lastName: lastNames.join(' ') || 'User',
      gradeLevel: 'Grade 11',
      dateOfBirth: '2008-01-01',
      enrollmentDate: new Date().toISOString().split('T')[0],
      institutionId: targetInstId,
      institutionName: db.institutions.find((i) => i.id === targetInstId)?.name,
      currentGpa: 3.5,
      attendanceRate: 98.0,
      profileSharingConsent: true,
      bio: 'Enthusiastic learner setting academic development goals.',
    });
  }

  const newUser: User = {
    id: newUserId,
    email: email.trim().toLowerCase(),
    fullName: fullName.trim(),
    role,
    institutionId: targetInstId,
    studentId: associatedStudentId,
    createdAt: new Date().toISOString(),
  };

  const salt = bcrypt.genSaltSync(10);
  db.passwordHashes[newUserId] = bcrypt.hashSync(password, salt);
  db.users.push(newUser);

  // Add audit log
  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: targetInstId,
    userId: newUserId,
    userEmail: newUser.email,
    action: 'USER_REGISTERED',
    resourceType: 'User',
    resourceId: newUserId,
    details: `User registered with role ${role}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();

  const token = signToken(newUser);
  res.status(201).json({ token, user: newUser });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();
  let student = null;
  if (user.studentId) {
    student = db.students.find((s) => s.id === user.studentId) || null;
  }
  const institution = db.institutions.find((i) => i.id === user.institutionId) || null;
  res.json({ user, student, institution });
});

app.post('/api/auth/seed-reset', (req: Request, res: Response) => {
  initDatabase(true);
  res.json({ message: 'Database reset to initial demo seeds.' });
});

// ==========================================
// STUDENT PROFILE ROUTES
// ==========================================

app.get('/api/students', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();

  if (user.role === 'student' || user.role === 'parent') {
    const student = db.students.find((s) => s.id === user.studentId);
    res.json(student ? [student] : []);
    return;
  }

  // Teacher or Admin: return students in their institution
  const students = db.students.filter((s) => s.institutionId === user.institutionId);
  res.json(students);
});

app.get('/api/students/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = req.params.id;

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const student = db.students.find((s) => s.id === studentId);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  // Retrieve comprehensive profile sections
  const academicRecords = db.academicRecords.filter((r) => r.studentId === studentId);
  const interests = db.studentInterests.filter((i) => i.studentId === studentId);
  const skills = db.skillRecords.filter((s) => s.studentId === studentId);
  const activities = db.studentActivities.filter((a) => a.studentId === studentId);
  const goals = db.developmentGoals.filter((g) => g.studentId === studentId);
  const rawReflections = db.studentReflections.filter((r) => r.studentId === studentId);

  // Filter private reflections for non-students
  const reflections = rawReflections.filter((r) => (user.role === 'student' ? true : !r.isPrivate));
  const recommendations = db.recommendations.filter((r) => r.studentId === studentId);

  res.json({
    student,
    academicRecords,
    interests,
    skills,
    activities,
    goals,
    reflections,
    recommendations,
  });
});

app.post('/api/students', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { firstName, lastName, studentIdNumber, gradeLevel, dateOfBirth, bio, guardianName, guardianEmail } = req.body;

  if (!firstName || !lastName || !studentIdNumber) {
    res.status(400).json({ error: 'First name, last name, and student ID number are required.' });
    return;
  }

  const db = getDatabase();
  const newStudentId = `stu-${Date.now()}`;
  const newStudent = {
    id: newStudentId,
    userId: `usr-gen-${Date.now()}`,
    studentIdNumber,
    firstName,
    lastName,
    gradeLevel: gradeLevel || 'Grade 11',
    dateOfBirth: dateOfBirth || '2008-01-01',
    enrollmentDate: new Date().toISOString().split('T')[0],
    institutionId: user.institutionId,
    institutionName: db.institutions.find((i) => i.id === user.institutionId)?.name,
    currentGpa: 3.5,
    attendanceRate: 98.0,
    guardianName,
    guardianEmail,
    profileSharingConsent: true,
    bio: bio || 'Student profile created by faculty.',
  };

  db.students.push(newStudent);

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'STUDENT_CREATED',
    resourceType: 'Student',
    resourceId: newStudentId,
    details: `Created student record for ${firstName} ${lastName} (${studentIdNumber}).`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.status(201).json(newStudent);
});

// ==========================================
// ACADEMIC RECORDS ROUTES
// ==========================================

app.get('/api/academics', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const records = db.academicRecords.filter((r) => r.studentId === studentId);
  res.json(records);
});

app.post('/api/academics', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, subject, assessmentName, score, maxScore, term, gradeLevel, assessmentDate, notes } = req.body;

  if (!studentId || !subject || !assessmentName || score === undefined || maxScore === undefined) {
    res.status(400).json({ error: 'Missing required academic fields.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const numScore = Number(score);
  const numMaxScore = Number(maxScore);

  // Numerical validation rule from Section 9
  if (numMaxScore <= 0) {
    res.status(400).json({ error: 'maximum_score must be greater than zero.' });
    return;
  }
  if (numScore < 0 || numScore > numMaxScore) {
    res.status(400).json({ error: 'Score cannot be negative or exceed maximum score.' });
    return;
  }

  const percentage = Number(((numScore / numMaxScore) * 100).toFixed(1));
  const db = getDatabase();
  const institution = db.institutions.find((i) => i.id === user.institutionId);

  const newRecord: AcademicRecord = {
    id: `acad-${Date.now()}`,
    studentId,
    subject: subject.trim(),
    assessmentName: assessmentName.trim(),
    score: numScore,
    maxScore: numMaxScore,
    percentage,
    term: term || 'Fall 2024',
    gradeLevel: gradeLevel || 'Grade 11',
    assessmentDate: assessmentDate || new Date().toISOString().split('T')[0],
    sourceInstitution: institution?.name || 'Authorized Institution',
    verificationStatus: 'VERIFIED FACT',
    notes,
  };

  db.academicRecords.push(newRecord);

  // Recalculate GPA roughly
  const studentRecords = db.academicRecords.filter((r) => r.studentId === studentId);
  const avgPct = studentRecords.reduce((acc, c) => acc + c.percentage, 0) / studentRecords.length;
  const newGpa = Number((avgPct / 25).toFixed(2));
  const student = db.students.find((s) => s.id === studentId);
  if (student) {
    student.currentGpa = Math.min(4.0, newGpa);
  }

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'ACADEMIC_RECORD_ADDED',
    resourceType: 'AcademicRecord',
    resourceId: newRecord.id,
    details: `Added assessment ${assessmentName} for ${subject} (Score: ${score}/${maxScore}, ${percentage}%).`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.status(201).json(newRecord);
});

app.delete('/api/academics/:id', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const recordId = req.params.id;
  const db = getDatabase();

  const recordIndex = db.academicRecords.findIndex((r) => r.id === recordId);
  if (recordIndex === -1) {
    res.status(404).json({ error: 'Academic record not found.' });
    return;
  }

  const record = db.academicRecords[recordIndex];
  const auth = canAccessStudent(user, record.studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  db.academicRecords.splice(recordIndex, 1);
  saveDatabase();
  res.json({ success: true, message: 'Record removed successfully.' });
});

app.get('/api/academics/trends', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const result = executeGroundedTool(user, 'calculate_academic_trends', { student_id: studentId });
  if (!result.success) {
    res.status(403).json({ error: result.error });
    return;
  }
  res.json(result.data);
});

// ==========================================
// STUDENT JOURNAL & REFLECTIONS
// ==========================================

app.get('/api/reflections', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const allReflections = db.studentReflections.filter((r) => r.studentId === studentId);

  // Section 8: Private reflections must NOT automatically become visible to teachers or parents
  const visible = allReflections.filter((r) => {
    if (user.role === 'student' && user.studentId === studentId) return true;
    return !r.isPrivate;
  });

  res.json(visible);
});

app.post('/api/reflections', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = user.studentId || req.body.studentId;

  if (!studentId) {
    res.status(400).json({ error: 'Student ID required.' });
    return;
  }

  // Only the student can post personal journal reflections
  if (user.role !== 'student' || user.studentId !== studentId) {
    res.status(403).json({ error: 'Only the student can create journal reflections.' });
    return;
  }

  const { whatLearned, whatDifficult, whatEnjoyed, whatCompleted, skillToImprove, nextGoal, tags, isPrivate } = req.body;

  const db = getDatabase();
  const newReflection: StudentReflection = {
    id: `ref-${Date.now()}`,
    studentId,
    date: new Date().toISOString().split('T')[0],
    whatLearned: whatLearned || '',
    whatDifficult: whatDifficult || '',
    whatEnjoyed: whatEnjoyed || '',
    whatCompleted: whatCompleted || '',
    skillToImprove: skillToImprove || '',
    nextGoal: nextGoal || '',
    tags: Array.isArray(tags) ? tags : ['learning'],
    isPrivate: Boolean(isPrivate),
    aiObservation: 'Demonstrates consistent self-awareness and active metacognitive development.',
  };

  db.studentReflections.unshift(newReflection);
  saveDatabase();
  res.status(201).json(newReflection);
});

app.delete('/api/reflections/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const id = req.params.id;
  const db = getDatabase();
  const index = db.studentReflections.findIndex((r) => r.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Reflection not found.' });
    return;
  }

  const reflection = db.studentReflections[index];
  if (user.role !== 'student' || user.studentId !== reflection.studentId) {
    res.status(403).json({ error: 'Unauthorized to delete this reflection.' });
    return;
  }

  db.studentReflections.splice(index, 1);
  saveDatabase();
  res.json({ success: true });
});

// ==========================================
// SKILLS & ACHIEVEMENTS PORTFOLIO
// ==========================================

app.get('/api/skills', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  res.json(db.skillRecords.filter((s) => s.studentId === studentId));
});

app.post('/api/skills', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, skillName, category, evidenceTitle, evidenceUrl } = req.body;

  const targetStudentId = studentId || user.studentId;
  const auth = canAccessStudent(user, targetStudentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const isTeacher = user.role === 'teacher' || user.role === 'admin';
  const db = getDatabase();

  const newSkill: SkillRecord = {
    id: `skl-${Date.now()}`,
    studentId: targetStudentId,
    skillName: skillName.trim(),
    category: category || 'General Competency',
    source: isTeacher ? 'VERIFIED FACT' : 'STUDENT-REPORTED',
    evidenceTitle,
    evidenceUrl,
    verifiedByTeacherId: isTeacher ? user.id : undefined,
    verifiedTeacherName: isTeacher ? user.fullName : undefined,
    verifiedAt: isTeacher ? new Date().toISOString() : undefined,
    status: isTeacher ? 'verified' : 'pending',
  };

  db.skillRecords.push(newSkill);
  saveDatabase();
  res.status(201).json(newSkill);
});

app.put('/api/skills/:id/verify', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const skillId = req.params.id;
  const db = getDatabase();

  const skill = db.skillRecords.find((s) => s.id === skillId);
  if (!skill) {
    res.status(404).json({ error: 'Skill record not found.' });
    return;
  }

  skill.status = 'verified';
  skill.source = 'VERIFIED FACT';
  skill.verifiedByTeacherId = user.id;
  skill.verifiedTeacherName = user.fullName;
  skill.verifiedAt = new Date().toISOString();

  // Create notification for student
  const studentUser = db.users.find((u) => u.studentId === skill.studentId);
  if (studentUser) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: studentUser.id,
      title: 'Evidence Verified by Faculty',
      message: `Your skill "${skill.skillName}" was officially certified by ${user.fullName}.`,
      type: 'success',
      read: false,
      timestamp: new Date().toISOString(),
    });
  }

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'RECORD_VERIFIED',
    resourceType: 'SkillRecord',
    resourceId: skill.id,
    details: `Verified skill "${skill.skillName}" for student ${skill.studentId}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.json(skill);
});

// ==========================================
// STUDENT INTERESTS & GOALS
// ==========================================

app.get('/api/interests', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  const db = getDatabase();
  res.json(db.studentInterests.filter((i) => i.studentId === studentId));
});

app.post('/api/interests', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, category, interestName, proficiencyLevel } = req.body;
  const targetStudentId = studentId || user.studentId;

  const auth = canAccessStudent(user, targetStudentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const newInterest: StudentInterest = {
    id: `int-${Date.now()}`,
    studentId: targetStudentId,
    category: category || 'General',
    interestName: interestName.trim(),
    proficiencyLevel: proficiencyLevel || 'Intermediate',
    source: user.role === 'teacher' ? 'TEACHER-OBSERVED' : 'STUDENT-REPORTED',
    addedDate: new Date().toISOString().split('T')[0],
  };

  db.studentInterests.push(newInterest);
  saveDatabase();
  res.status(201).json(newInterest);
});

app.get('/api/goals', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  const db = getDatabase();
  res.json(db.developmentGoals.filter((g) => g.studentId === studentId));
});

app.post('/api/goals', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, title, category, targetDate, linkedSkills } = req.body;
  const targetStudentId = studentId || user.studentId;

  const db = getDatabase();
  const newGoal: DevelopmentGoal = {
    id: `goal-${Date.now()}`,
    studentId: targetStudentId,
    title: title.trim(),
    category: category || 'Academic',
    targetDate: targetDate || '2025-06-01',
    status: 'in_progress',
    progressPercent: 20,
    linkedSkills: Array.isArray(linkedSkills) ? linkedSkills : [],
  };

  db.developmentGoals.push(newGoal);
  saveDatabase();
  res.status(201).json(newGoal);
});

app.put('/api/goals/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const goalId = req.params.id;
  const { progressPercent, status } = req.body;
  const db = getDatabase();
  const goal = db.developmentGoals.find((g) => g.id === goalId);
  if (!goal) {
    res.status(404).json({ error: 'Goal not found.' });
    return;
  }

  if (progressPercent !== undefined) goal.progressPercent = Math.min(100, Math.max(0, Number(progressPercent)));
  if (status) goal.status = status;

  saveDatabase();
  res.json(goal);
});

// ==========================================
// RECOMMENDATIONS ENGINE
// ==========================================

app.get('/api/recommendations', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const recs = generateActivityRecommendationsForStudent(studentId);
  res.json(recs);
});

app.put('/api/recommendations/:id/feedback', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const recId = req.params.id;
  const { feedbackStatus } = req.body;
  const db = getDatabase();

  const rec = db.recommendations.find((r) => r.id === recId);
  if (rec) {
    rec.feedbackStatus = feedbackStatus;
    saveDatabase();
    res.json(rec);
    return;
  }

  res.json({ id: recId, feedbackStatus });
});

// ==========================================
// AI CHAT & TEXT-TO-SPEECH
// ==========================================

app.post('/api/chat', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, message, enableSearch } = req.body;

  const targetStudentId = studentId || user.studentId;
  if (!targetStudentId) {
    res.status(400).json({ error: 'Student ID context is required for grounded assistance.' });
    return;
  }

  try {
    const result = await handleAIChat({
      user,
      studentId: targetStudentId,
      message,
      enableSearch: enableSearch ?? true,
    });
    res.json(result);
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err?.message || 'AI request failed' });
  }
});

app.post('/api/tts', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ error: 'Text is required for TTS synthesis.' });
    return;
  }

  try {
    const audioBase64 = await generateSpeechTTS(text);
    if (!audioBase64) {
      res.status(500).json({ error: 'TTS audio could not be generated' });
      return;
    }
    res.json({ audioBase64, format: 'audio/wav' });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'TTS failed' });
  }
});

// ==========================================
// IMPORT & EXPORT
// ==========================================

app.post('/api/import/csv-preview', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const { csvText, studentId } = req.body;
  if (!csvText) {
    res.status(400).json({ error: 'No CSV content provided.' });
    return;
  }

  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    res.status(400).json({ error: 'CSV must contain a header row and at least one data row.' });
    return;
  }

  const headers = lines[0].split(',').map((h: string) => h.trim().toLowerCase());
  const validRows: any[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((p: string) => p.trim());
    const rowObj: any = {};
    headers.forEach((h: string, idx: number) => {
      rowObj[h] = parts[idx];
    });

    const subject = rowObj['subject'];
    const assessment = rowObj['assessmentname'] || rowObj['assessment'];
    const score = Number(rowObj['score']);
    const maxScore = Number(rowObj['maxscore'] || rowObj['max_score'] || 100);
    const term = rowObj['term'] || 'Fall 2024';

    if (!subject || !assessment) {
      errors.push(`Row ${i + 1}: Missing subject or assessment name.`);
      continue;
    }
    if (isNaN(score) || isNaN(maxScore) || maxScore <= 0 || score < 0 || score > maxScore) {
      errors.push(`Row ${i + 1}: Invalid score range (${score}/${maxScore}).`);
      continue;
    }

    validRows.push({
      subject,
      assessmentName: assessment,
      score,
      maxScore,
      percentage: Number(((score / maxScore) * 100).toFixed(1)),
      term,
      gradeLevel: rowObj['gradelevel'] || 'Grade 11',
      assessmentDate: rowObj['date'] || new Date().toISOString().split('T')[0],
      sourceInstitution: req.user!.institutionId,
    });
  }

  res.json({
    totalRows: lines.length - 1,
    validRowCount: validRows.length,
    errorCount: errors.length,
    errors,
    preview: validRows.slice(0, 5),
    validRows,
  });
});

app.post('/api/import/csv-commit', requireAuth, requireRole(['teacher', 'admin']), (req: AuthenticatedRequest, res: Response) => {
  const { studentId, validRows } = req.body;
  if (!studentId || !Array.isArray(validRows) || validRows.length === 0) {
    res.status(400).json({ error: 'Valid rows and student ID are required to commit.' });
    return;
  }

  const user = req.user!;
  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const institution = db.institutions.find((i) => i.id === user.institutionId);

  let inserted = 0;
  validRows.forEach((row) => {
    const newRecord: AcademicRecord = {
      id: `acad-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      studentId,
      subject: row.subject,
      assessmentName: row.assessmentName,
      score: row.score,
      maxScore: row.maxScore,
      percentage: row.percentage,
      term: row.term,
      gradeLevel: row.gradeLevel,
      assessmentDate: row.assessmentDate,
      sourceInstitution: institution?.name || 'Verified Institution',
      verificationStatus: 'VERIFIED FACT',
    };
    db.academicRecords.push(newRecord);
    inserted++;
  });

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'CSV_IMPORT_COMMITTED',
    resourceType: 'AcademicRecord',
    details: `Imported ${inserted} academic records for student ${studentId}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.json({ success: true, count: inserted });
});

// CSV Export
app.get('/api/export/csv', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const records = db.academicRecords.filter((r) => r.studentId === studentId);

  const header = 'Subject,Assessment,Score,MaxScore,Percentage,Term,Date,VerificationStatus,SourceInstitution\n';
  const rows = records.map((r) =>
    `"${r.subject}","${r.assessmentName}",${r.score},${r.maxScore},${r.percentage},"${r.term}","${r.assessmentDate}","${r.verificationStatus}","${r.sourceInstitution}"`
  ).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="edusphere_academic_records_${studentId}.csv"`);
  res.send(header + rows);
});

// JSON Export (Portable Schema)
app.get('/api/export/json', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const studentId = (req.query.studentId as string) || user.studentId;
  if (!studentId) {
    res.status(400).json({ error: 'studentId is required.' });
    return;
  }

  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const student = db.students.find((s) => s.id === studentId);
  const academicRecords = db.academicRecords.filter((r) => r.studentId === studentId);
  const skills = db.skillRecords.filter((s) => s.studentId === studentId);
  const interests = db.studentInterests.filter((i) => i.studentId === studentId);
  const activities = db.studentActivities.filter((a) => a.studentId === studentId);
  const goals = db.developmentGoals.filter((g) => g.studentId === studentId);

  const exportPayload = {
    schemaVersion: '1.2.0',
    platform: 'EduSphere AI Student Intelligence',
    exportedAt: new Date().toISOString(),
    student,
    academicRecords,
    skills,
    interests,
    activities,
    goals,
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="edusphere_profile_${studentId}.json"`);
  res.json(exportPayload);
});

// ==========================================
// PORTABLE PROFILE TRANSFERS
// ==========================================

app.get('/api/transfers', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();

  if (user.role === 'admin' || user.role === 'teacher') {
    const list = db.transferRequests.filter(
      (t) => t.sourceInstitutionId === user.institutionId || t.receivingInstitutionId === user.institutionId
    );
    res.json(list);
    return;
  }

  // Student: see their own transfer request
  const studentTransfers = db.transferRequests.filter((t) => t.studentId === user.studentId);
  res.json(studentTransfers);
});

app.post('/api/transfers', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { studentId, receivingInstitutionId, notes } = req.body;
  const targetStudentId = studentId || user.studentId;

  const auth = canAccessStudent(user, targetStudentId);
  if (!auth.authorized) {
    res.status(403).json({ error: auth.reason });
    return;
  }

  const db = getDatabase();
  const student = db.students.find((s) => s.id === targetStudentId);
  const sourceInst = db.institutions.find((i) => i.id === student?.institutionId);
  const recInst = db.institutions.find((i) => i.id === receivingInstitutionId);

  const newTransfer: ProfileTransferRequest = {
    id: `trans-${Date.now()}`,
    studentId: targetStudentId,
    studentName: `${student?.firstName} ${student?.lastName}`,
    sourceInstitutionId: sourceInst?.id || 'inst-1',
    sourceInstitutionName: sourceInst?.name || 'Current School',
    receivingInstitutionId: receivingInstitutionId || 'inst-2',
    receivingInstitutionName: recInst?.name || 'Receiving School',
    requestedByUserId: user.id,
    status: 'pending',
    requestDate: new Date().toISOString(),
    transferToken: `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
    notes,
  };

  db.transferRequests.unshift(newTransfer);

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'TRANSFER_REQUESTED',
    resourceType: 'ProfileTransferRequest',
    resourceId: newTransfer.id,
    details: `Initiated portable profile transfer to ${newTransfer.receivingInstitutionName}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.status(201).json(newTransfer);
});

app.put('/api/transfers/:id/status', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const transferId = req.params.id;
  const { status } = req.body;

  const db = getDatabase();
  const transfer = db.transferRequests.find((t) => t.id === transferId);
  if (!transfer) {
    res.status(404).json({ error: 'Transfer request not found.' });
    return;
  }

  transfer.status = status;
  if (status === 'approved') {
    transfer.approvedDate = new Date().toISOString();
  }

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: `TRANSFER_${status.toUpperCase()}`,
    resourceType: 'ProfileTransferRequest',
    resourceId: transfer.id,
    details: `Transfer request ${status} by admin ${user.fullName}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.json(transfer);
});

// ==========================================
// AUDIT, NOTIFICATIONS & ADMIN
// ==========================================

app.get('/api/audit', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();
  const logs = db.auditLogs.filter((l) => l.institutionId === user.institutionId);
  res.json(logs);
});

app.get('/api/notifications', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();
  res.json(db.notifications.filter((n) => n.userId === user.id));
});

app.put('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const notifId = req.params.id;
  const db = getDatabase();
  const notif = db.notifications.find((n) => n.id === notifId);
  if (notif) notif.read = true;
  saveDatabase();
  res.json({ success: true });
});

app.get('/api/admin/institution', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();
  const inst = db.institutions.find((i) => i.id === user.institutionId);
  res.json(inst);
});

app.put('/api/admin/institution', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const { llmProvider, ollamaBaseUrl, ollamaModel, dataRetentionDays } = req.body;
  const db = getDatabase();
  const inst = db.institutions.find((i) => i.id === user.institutionId);
  if (!inst) {
    res.status(404).json({ error: 'Institution not found.' });
    return;
  }

  if (llmProvider) inst.llmProvider = llmProvider;
  if (ollamaBaseUrl) inst.ollamaBaseUrl = ollamaBaseUrl;
  if (ollamaModel) inst.ollamaModel = ollamaModel;
  if (dataRetentionDays) inst.dataRetentionDays = Number(dataRetentionDays);

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    institutionId: user.institutionId,
    userId: user.id,
    userEmail: user.email,
    action: 'SETTINGS_UPDATED',
    resourceType: 'Institution',
    details: `Updated LLM provider to ${inst.llmProvider}.`,
    timestamp: new Date().toISOString(),
  });

  saveDatabase();
  res.json(inst);
});

app.get('/api/admin/users', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const db = getDatabase();
  const users = db.users.filter((u) => u.institutionId === user.institutionId);
  res.json(users);
});

// ==========================================
// VITE SPA MIDDLEWARE MOUNTING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduSphere AI fullstack server active on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EduSphere AI server:', err);
});
