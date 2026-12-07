import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Award,
  Target,
  ShieldCheck,
  Compass,
  CheckCircle2,
  Calendar,
  Lock,
  ExternalLink,
  ChevronRight,
  Mic,
} from 'lucide-react';
import { Student, AcademicRecord, SkillRecord, DevelopmentGoal, Recommendation } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';
import { AcademicTrendsChart } from '../components/charts/AcademicCharts.tsx';

interface ParentDashboardProps {
  parentName: string;
  student: Student;
  onNavigate: (page: string) => void;
  onOpenVoiceModal: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  parentName,
  student,
  onNavigate,
  onOpenVoiceModal,
}) => {
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [goals, setGoals] = useState<DevelopmentGoal[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadParentView();
  }, [student.id]);

  const loadParentView = async () => {
    setLoading(true);
    try {
      const [recList, sklList, goalList, recmdList] = await Promise.all([
        api.getAcademics(student.id),
        api.getSkills(student.id),
        api.getGoals(student.id),
        api.getRecommendations(student.id),
      ]);
      setRecords(recList || []);
      setSkills(sklList || []);
      setGoals(goalList || []);
      setRecommendations(recmdList || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalPct = records.reduce((acc, c) => acc + c.percentage, 0);
  const avg = records.length > 0 ? (totalPct / records.length).toFixed(1) : '0';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0C1B33] to-[#0284C7] p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#38BDF8] bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
            Authorized Parent Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
            Welcome, {parentName}
          </h1>
          <p className="text-xs sm:text-sm text-[#BAE6FD] mt-1 max-w-xl">
            Reviewing verified progress, certified portfolio milestones, and home-learning opportunities for <strong className="text-white">{student.firstName} {student.lastName}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenVoiceModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-[#0284C7] font-semibold text-xs shadow-md hover:bg-[#F0F9FF] transition-all"
          >
            <Mic className="w-4 h-4 text-[#0284C7]" />
            <span>Voice Assistant</span>
          </button>
        </div>
      </div>

      {/* Privacy Guarantee Notice Box */}
      <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
        <div className="text-xs text-[#475569]">
          <strong className="text-[#0F172A] font-semibold">Educational Privacy &amp; Diary Isolation:</strong> Under EduSphere AI's privacy charter (Section 20 &amp; 31), personal self-reflections written by students remain private to support self-directed emotional maturity. Only verified academic milestones, faculty observations, and approved learning opportunities are displayed here.
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Academic Performance</span>
            <GraduationCap className="w-4 h-4 text-[#0284C7]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{avg}%</span>
            <span className="text-xs text-emerald-700 font-semibold">GPA {student.currentGpa}</span>
          </div>
          <div className="mt-2">
            <VerifiedBadge source="VERIFIED FACT" size="sm" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Certified Competencies</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">
              {skills.filter((s) => s.status === 'verified').length}
            </span>
            <span className="text-xs text-[#475569]">Faculty Verified</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2">Zero self-reported inflation</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Attendance Consistency</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{student.attendanceRate}%</span>
            <span className="text-xs text-emerald-700 font-semibold">Exemplary</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2">School Official Registrar</p>
        </div>
      </div>

      {/* Trajectory Chart */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-[#0F172A]">Academic Development Over Terms</h3>
            <p className="text-xs text-[#475569]">Official assessment grades certified by teachers</p>
          </div>
          <VerifiedBadge source="VERIFIED FACT" size="sm" />
        </div>
        <AcademicTrendsChart records={records} />
      </div>

      {/* Practical Home Learning Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Teacher-Approved Next Steps</h3>
              <p className="text-xs text-[#475569]">Explorations aligned with {student.firstName}'s strengths</p>
            </div>
            <VerifiedBadge source="AI-GENERATED" size="sm" />
          </div>

          <div className="space-y-3">
            {recommendations.slice(0, 3).map((rec) => (
              <div key={rec.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-xs text-[#0F172A]">{rec.title}</h4>
                  <span className="text-[10px] font-bold text-[#0284C7] px-2 py-0.5 rounded-md bg-[#E0F2FE]">
                    Match: {(rec.score * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-xs text-[#475569] mt-1">{rec.reason}</p>
                <div className="mt-2 pt-2 border-t border-[#BAE6FD]/40 text-[11px] text-[#0284C7] font-semibold">
                  How family can support: <span className="font-normal text-[#0F172A]">{rec.suggestedNextStep}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Milestones */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Tracked Development Milestones</h3>
              <p className="text-xs text-[#475569]">Long-term academic and portfolio goals</p>
            </div>
            <Target className="w-4 h-4 text-[#0284C7]" />
          </div>

          <div className="space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#0F172A]">{g.title}</span>
                  <span className="text-[10px] font-semibold text-[#0284C7] px-2 py-0.5 rounded-md bg-white border border-[#BAE6FD]">
                    {g.progressPercent}% Target
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-[#0284C7] h-1.5 rounded-full"
                    style={{ width: `${g.progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-[#475569] mt-1.5">
                  <span>Category: {g.category}</span>
                  <span>Target Date: {g.targetDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
