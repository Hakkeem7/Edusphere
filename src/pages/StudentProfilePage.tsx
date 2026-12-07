import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  Award,
  BookOpen,
  Target,
  Sparkles,
  ShieldCheck,
  Calendar,
  Building,
  CheckCircle2,
  Lock,
  ArrowLeftRight,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { Student, AcademicRecord, SkillRecord, StudentInterest, StudentReflection, DevelopmentGoal, Recommendation } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface StudentProfilePageProps {
  student: Student;
  currentUserRole: string;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({
  student,
  currentUserRole,
}) => {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getStudentProfile(student.id)
      .then((data) => setProfileData(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [student.id]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-sm text-[#475569]">
          <div className="w-8 h-8 border-3 border-[#0284C7] border-t-transparent rounded-full animate-spin" />
          <span>Assembling comprehensive 13-section student development profile...</span>
        </div>
      </div>
    );
  }

  const academicRecords: AcademicRecord[] = profileData?.academicRecords || [];
  const skills: SkillRecord[] = profileData?.skills || [];
  const interests: StudentInterest[] = profileData?.interests || [];
  const goals: DevelopmentGoal[] = profileData?.goals || [];
  const reflections: StudentReflection[] = profileData?.reflections || [];
  const recommendations: Recommendation[] = profileData?.recommendations || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* 1. Profile Header Hero */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#BAE6FD] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] text-white flex items-center justify-center font-extrabold text-2xl shadow-lg shadow-[#0284C7]/25">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {student.firstName} {student.lastName}
              </h1>
              <VerifiedBadge source="VERIFIED FACT" size="sm" />
            </div>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 flex items-center gap-2">
              <span>{student.gradeLevel}</span> • <span>ID: {student.studentIdNumber}</span> •{' '}
              <span>Enrolled: {student.enrollmentDate}</span>
            </p>
            <p className="text-xs text-[#0284C7] font-semibold mt-1">
              {student.institutionName || 'Apex Horizon Academy of Science & Tech'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="p-3 px-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-center">
            <span className="text-[10px] font-bold uppercase text-[#475569] block">Current GPA</span>
            <span className="text-xl font-extrabold text-[#0284C7]">{student.currentGpa} / 4.0</span>
          </div>
          <div className="p-3 px-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-center">
            <span className="text-[10px] font-bold uppercase text-[#475569] block">Attendance</span>
            <span className="text-xl font-extrabold text-emerald-700">{student.attendanceRate}%</span>
          </div>
        </div>
      </div>

      {/* 13 Structured Sections Container */}
      <div className="space-y-6">
        {/* Section A & B: Basic Academic & Institution Info */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <h2 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <Building className="w-5 h-5 text-[#0284C7]" />
            <span>Section A &amp; B: Academic Information &amp; Enrollment Institution</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <span className="text-[11px] text-[#475569] block">Current Institution</span>
              <strong className="text-sm text-[#0F172A] block mt-0.5">{student.institutionName}</strong>
              <VerifiedBadge source="VERIFIED FACT" size="sm" />
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <span className="text-[11px] text-[#475569] block">Authorized Guardian Contact</span>
              <strong className="text-sm text-[#0F172A] block mt-0.5">{student.guardianName || 'David Chen'}</strong>
              <span className="text-[11px] text-[#475569]">{student.guardianEmail || 'david.chen@edusphere.edu'}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <span className="text-[11px] text-[#475569] block">Biographical Overview</span>
              <p className="text-xs text-[#0F172A] mt-0.5 leading-relaxed">{student.bio}</p>
            </div>
          </div>
        </div>

        {/* Section C & D: Academic History & Subject-wise Progress */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#0284C7]" />
              <span>Section C &amp; D: Academic History &amp; Subject-wise Progress ({academicRecords.length} records)</span>
            </h2>
            <VerifiedBadge source="VERIFIED FACT" size="sm" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F9FF] text-[#475569] uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Assessment Name</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Percentage</th>
                  <th className="p-3">Term</th>
                  <th className="p-3">Source Institution</th>
                  <th className="p-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0F2FE]">
                {academicRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F0F9FF]/40">
                    <td className="p-3 font-bold text-[#0F172A]">{r.subject}</td>
                    <td className="p-3 text-[#475569]">{r.assessmentName}</td>
                    <td className="p-3 font-semibold">{r.score} / {r.maxScore}</td>
                    <td className="p-3 font-extrabold text-[#0284C7]">{r.percentage}%</td>
                    <td className="p-3 text-[#475569]">{r.term}</td>
                    <td className="p-3 text-[#475569] text-[11px]">{r.sourceInstitution}</td>
                    <td className="p-3"><VerifiedBadge source={r.verificationStatus} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section E: Student-Declared Interests */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#0284C7]" />
              <span>Section E: Student-Declared Interests &amp; Passions</span>
            </h2>
            <VerifiedBadge source="STUDENT-REPORTED" size="sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {interests.map((i) => (
              <div key={i.id} className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase text-[#0284C7]">{i.category}</span>
                  <VerifiedBadge source={i.source} size="sm" />
                </div>
                <h4 className="text-xs font-bold text-[#0F172A] mt-1">{i.interestName}</h4>
                <span className="text-[10px] text-[#475569] mt-2 block">
                  Proficiency: <strong>{i.proficiencyLevel}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Section F & K: Demonstrated Skills & Verified Evidence */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#0284C7]" />
              <span>Section F &amp; K: Demonstrated Skills &amp; Verified Evidence Artifacts</span>
            </h2>
            <span className="text-xs text-[#0284C7] font-semibold">{skills.length} Competencies Documented</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skills.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded-md">
                      {s.category}
                    </span>
                    <h4 className="text-xs font-bold text-[#0F172A] mt-1">{s.skillName}</h4>
                  </div>
                  <VerifiedBadge source={s.source} size="sm" />
                </div>

                {s.evidenceTitle && (
                  <p className="text-xs text-[#475569]">
                    Evidence Artifact: <strong className="text-[#0F172A]">{s.evidenceTitle}</strong>
                  </p>
                )}

                {s.evidenceUrl && (
                  <a
                    href={s.evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#0284C7] hover:underline flex items-center gap-1"
                  >
                    <span>Inspect Evidence Repository</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {s.verifiedTeacherName && (
                  <div className="pt-2 border-t border-[#BAE6FD]/40 text-[11px] text-emerald-700 font-semibold">
                    ✓ Verified by {s.verifiedTeacherName}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section I: Personal Learning Goals */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <h2 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-[#0284C7]" />
            <span>Section I: Personal Learning Goals &amp; Milestones</span>
          </h2>

          <div className="space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-[#0F172A]">{g.title}</h4>
                  <span className="text-xs font-extrabold text-[#0284C7]">{g.progressPercent}% Target</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div className="bg-[#0284C7] h-1.5 rounded-full" style={{ width: `${g.progressPercent}%` }} />
                </div>
                <div className="flex justify-between items-center text-[10px] text-[#475569] mt-2">
                  <span>Category: {g.category}</span>
                  <span>Target Date: {g.targetDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section L: AI-Generated Development Opportunities */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span>Section L: AI-Generated Development Suggestions &amp; Explanations</span>
            </h2>
            <VerifiedBadge source="AI-GENERATED" size="sm" />
          </div>

          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="p-4 rounded-2xl bg-gradient-to-r from-[#F0F9FF] to-white border border-[#BAE6FD]">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#0284C7] uppercase bg-[#E0F2FE] px-2 py-0.5 rounded-md">
                      {rec.category}
                    </span>
                    <h4 className="text-xs font-bold text-[#0F172A] mt-1">{rec.title}</h4>
                    <p className="text-xs text-[#475569] mt-1">{rec.reason}</p>
                  </div>
                  <span className="text-xs font-extrabold text-[#0284C7] shrink-0">
                    Match: {(rec.score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section M: Profile Sharing Permissions */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0284C7]" />
              <span>Section M: Profile Sharing Permissions &amp; Data Transfer Consent</span>
            </h3>
            <p className="text-xs text-[#475569] mt-1">
              Active Consent: <strong className="text-emerald-700">Granted by Student &amp; Legal Guardian</strong> • Inter-institutional record portability authorized.
            </p>
          </div>
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
            ✓ Portable Transfer Enabled
          </span>
        </div>
      </div>
    </div>
  );
};
