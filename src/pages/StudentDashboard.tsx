import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  GraduationCap,
  Award,
  Target,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Compass,
  CheckCircle2,
  Calendar,
  ExternalLink,
  ChevronRight,
  Mic,
} from 'lucide-react';
import { Student, AcademicRecord, SkillRecord, StudentInterest, StudentReflection, DevelopmentGoal, Recommendation } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';
import { AcademicTrendsChart, SubjectPerformanceChart, GoalProgressChart } from '../components/charts/AcademicCharts.tsx';

interface StudentDashboardProps {
  student: Student;
  onNavigate: (page: string) => void;
  onOpenVoiceModal: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  onNavigate,
  onOpenVoiceModal,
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
          <span>Synthesizing student intelligence records...</span>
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

  const verifiedSkillsCount = skills.filter((s) => s.status === 'verified').length;
  const activeGoalsCount = goals.filter((g) => g.status === 'in_progress').length;

  const totalScores = academicRecords.reduce((acc, c) => acc + c.percentage, 0);
  const avgPercentage = academicRecords.length > 0 ? (totalScores / academicRecords.length).toFixed(1) : '0';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* 1. Header Greeting & Atmospheric Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-[#0C1B33] via-[#0284C7] to-[#38BDF8] p-6 sm:p-8 text-white shadow-xl overflow-hidden">
        {/* Soft abstract cloud glow */}
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#BAE6FD]" />
              <span>Fall 2024 Academic Term</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Welcome back, {student.firstName}!
            </h1>
            <p className="text-sm text-[#BAE6FD] max-w-xl">
              {student.bio || 'Your development records and demonstrated competencies are securely organized.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenVoiceModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-[#0284C7] hover:bg-[#F0F9FF] font-semibold text-xs shadow-md transition-all hover:scale-105 active:scale-95"
            >
              <Mic className="w-4 h-4 text-[#0284C7]" />
              <span>Voice Consultation</span>
            </button>
            <button
              onClick={() => onNavigate('chat')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs backdrop-blur-md transition-all"
            >
              <Sparkles className="w-4 h-4 text-[#38BDF8]" />
              <span>Open AI Assistant</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Academic Average</span>
            <div className="p-2 rounded-xl bg-sky-50 text-[#0284C7]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{avgPercentage}%</span>
            <span className="text-xs text-[#0284C7] font-semibold">GPA {student.currentGpa}</span>
          </div>
          <div className="mt-2">
            <VerifiedBadge source="VERIFIED FACT" size="sm" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Subjects Tracked</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{academicRecords.length}</span>
            <span className="text-xs text-[#475569]">Evaluations</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Authorized Transcript Records
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Verified Skills</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{verifiedSkillsCount}</span>
            <span className="text-xs text-slate-500">of {skills.length} Total</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2">Certified by Faculty Instructors</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Active Milestones</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{activeGoalsCount}</span>
            <span className="text-xs text-amber-700 font-medium">In Progress</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2">Next Target: May 2025</p>
        </div>
      </div>

      {/* 3. Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Academic Trajectory Over Time</h3>
              <p className="text-xs text-[#475569]">Deterministic percentages from authenticated school records</p>
            </div>
            <VerifiedBadge source="VERIFIED FACT" size="sm" />
          </div>
          <AcademicTrendsChart records={academicRecords} />
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-base text-[#0F172A]">Goal Completion</h3>
              <span className="text-xs text-[#0284C7] font-semibold">Active Targets</span>
            </div>
            <p className="text-xs text-[#475569] mb-4">Development goal status breakdown</p>
            <GoalProgressChart goals={goals} />
          </div>
          <button
            onClick={() => onNavigate('profile')}
            className="w-full mt-4 py-2 px-3 text-xs font-semibold text-[#0284C7] hover:bg-[#F0F9FF] rounded-xl border border-[#BAE6FD] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Manage Learning Goals</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Subject-wise Bar Chart & Recent Reflections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Subject Mastery Comparison</h3>
              <p className="text-xs text-[#475569]">Cumulative average by academic subject</p>
            </div>
            <button
              onClick={() => onNavigate('academics')}
              className="text-xs text-[#0284C7] font-semibold hover:underline"
            >
              View Full History →
            </button>
          </div>
          <SubjectPerformanceChart records={academicRecords} />
        </div>

        {/* Daily Journal Reflections */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Recent Learning Reflections</h3>
              <p className="text-xs text-[#475569]">Metacognitive journals &amp; self-direction</p>
            </div>
            <button
              onClick={() => onNavigate('reflections')}
              className="text-xs text-[#0284C7] font-semibold hover:underline"
            >
              Open Journal →
            </button>
          </div>

          <div className="space-y-3">
            {reflections.slice(0, 2).map((ref) => (
              <div key={ref.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                    {ref.date}
                  </span>
                  <div className="flex items-center gap-1">
                    {ref.isPrivate ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                        Private Vault
                      </span>
                    ) : (
                      <VerifiedBadge source="STUDENT-REPORTED" size="sm" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#475569] line-clamp-2">
                  <span className="font-semibold text-[#0F172A]">Learned:</span> {ref.whatLearned}
                </p>
                {ref.nextGoal && (
                  <p className="text-xs text-[#0284C7] mt-1 font-medium">
                    Next Goal: {ref.nextGoal}
                  </p>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                  {ref.tags.map((t) => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-[#BAE6FD] text-[#0284C7]">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Recommended Opportunities & Verified Portfolio preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-[#0F172A]">Tailored Learning Opportunities</h3>
                <VerifiedBadge source="AI-GENERATED" size="sm" />
              </div>
              <p className="text-xs text-[#475569]">Scored using deterministic alignment formula (Section 17)</p>
            </div>
            <button
              onClick={() => onNavigate('recommendations')}
              className="text-xs text-[#0284C7] font-semibold hover:underline"
            >
              See All Scored ({recommendations.length}) →
            </button>
          </div>

          <div className="space-y-3">
            {recommendations.slice(0, 2).map((rec) => (
              <div key={rec.id} className="p-4 rounded-2xl bg-gradient-to-r from-[#F0F9FF] to-white border border-[#BAE6FD]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7] px-2 py-0.5 rounded-md bg-[#E0F2FE]">
                      {rec.category}
                    </span>
                    <h4 className="font-bold text-sm text-[#0F172A] mt-1">{rec.title}</h4>
                    <p className="text-xs text-[#475569] mt-1">{rec.reason}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-base font-extrabold text-[#0284C7]">
                      {(rec.score * 100).toFixed(0)}%
                    </span>
                    <span className="text-[10px] text-[#475569] block">Match Score</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#E0F2FE] flex items-center justify-between text-xs">
                  <span className="text-[#475569]">Next Step: <strong className="text-[#0F172A]">{rec.suggestedNextStep}</strong></span>
                  <span className="text-xs font-semibold text-[#0284C7]">Difficulty: {rec.difficultyLevel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Highlights */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Portfolio Evidence</h3>
              <p className="text-xs text-[#475569]">Certified work and external artifacts</p>
            </div>
            <button
              onClick={() => onNavigate('skills')}
              className="text-xs text-[#0284C7] font-semibold hover:underline"
            >
              Portfolio →
            </button>
          </div>

          <div className="space-y-3">
            {skills.slice(0, 3).map((skl) => (
              <div key={skl.id} className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-[#0F172A]">{skl.skillName}</span>
                  <VerifiedBadge source={skl.source} size="sm" />
                </div>
                {skl.evidenceTitle && (
                  <p className="text-[11px] text-[#475569] mt-1">
                    Artifact: <em className="text-[#0284C7]">{skl.evidenceTitle}</em>
                  </p>
                )}
                {skl.verifiedTeacherName && (
                  <p className="text-[10px] text-emerald-700 font-medium mt-1">
                    ✓ Certified by {skl.verifiedTeacherName}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
