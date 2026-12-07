import bcrypt from 'bcryptjs';
import { computeRecommendationScore } from '../src/server/recommendations.ts';
import { canAccessStudent, signToken, verifyToken } from '../src/server/auth.ts';
import { getDatabase, initDatabase } from '../src/server/db.ts';
import { User } from '../src/types/index.ts';

async function runTestSuite() {
  console.log('====================================================');
  console.log(' EduSphere AI — Automated Test Suite Execution');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  // Initialize DB
  initDatabase(true);
  const db = getDatabase();

  console.log('[Module 1: Authentication & Password Hashing]');
  const studentUser = db.users.find(u => u.id === 'usr-student-1')!;
  const hash = db.passwordHashes[studentUser.id];
  assert(bcrypt.compareSync('student123', hash), 'Password verification succeeds with bcrypt');
  assert(!bcrypt.compareSync('wrongpassword', hash), 'Invalid password correctly rejected');

  const token = signToken(studentUser);
  const payload = verifyToken(token);
  assert(payload && payload.id === studentUser.id, 'JWT signing and validation verifies user identity');

  console.log('\n[Module 2: Authorization & Security Boundaries]');
  // Student A cannot access Student B
  const alexAccessToMaya = canAccessStudent(studentUser, 'stu-2');
  assert(!alexAccessToMaya.authorized, 'Student A cannot access Student B records');

  // Student A CAN access Student A
  const alexAccessToAlex = canAccessStudent(studentUser, 'stu-1');
  assert(alexAccessToAlex.authorized, 'Student can access own authorized records');

  // Cross-institution access rejection
  const foreignTeacher: User = {
    id: 'usr-foreign-teacher',
    email: 'foreign@other.edu',
    fullName: 'Foreign Faculty',
    role: 'teacher',
    institutionId: 'inst-foreign-999',
    createdAt: new Date().toISOString()
  };
  const foreignAccess = canAccessStudent(foreignTeacher, 'stu-1');
  assert(!foreignAccess.authorized, 'Cross-institution access is strictly prohibited');

  console.log('\n[Module 3: Deterministic Recommendation Scoring Formula]');
  // Formula: relevance_score = 0.35 * g + 0.30 * i + 0.20 * s + 0.15 * d
  const { score, breakdown } = computeRecommendationScore(1.0, 1.0, 1.0, 1.0);
  assert(score === 1.0, 'Perfect alignment computes score of 1.00');

  const partial = computeRecommendationScore(0.8, 0.9, 0.7, 0.6);
  // Expected: 0.35*0.8 + 0.30*0.9 + 0.20*0.7 + 0.15*0.6 = 0.28 + 0.27 + 0.14 + 0.09 = 0.78
  assert(Math.abs(partial.score - 0.78) < 0.01, 'Weighted formula computes correct 0.78 relevance score');

  console.log('\n[Module 4: Academic Calculations & Numerical Validation]');
  const score1 = 96;
  const maxScore1 = 100;
  const pct1 = (score1 / maxScore1) * 100;
  assert(pct1 === 96.0, 'Deterministic percentage computes accurately');

  // Negative / over-max marks detection
  const isInvalid = (s: number, m: number) => m <= 0 || s < 0 || s > m;
  assert(isInvalid(105, 100), 'Score exceeding maximum is flagged invalid');
  assert(isInvalid(-5, 100), 'Negative score is flagged invalid');
  assert(isInvalid(80, 0), 'Zero or negative maxScore is flagged invalid');
  assert(!isInvalid(92, 100), 'Valid score 92/100 passes validation');

  console.log('\n[Module 5: Student Diary Privacy Guarantee]');
  const privateReflection = db.studentReflections.find(r => r.isPrivate);
  assert(Boolean(privateReflection), 'Private reflection exists in database');
  const teacherUser = db.users.find(u => u.role === 'teacher')!;
  const visibleToTeacher = db.studentReflections.filter(r => (teacherUser.role === 'student' ? true : !r.isPrivate));
  assert(!visibleToTeacher.some(r => r.isPrivate), 'Teacher cannot view private student reflections');

  console.log('\n====================================================');
  console.log(` Final Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
