import React, { useState, useEffect } from 'react';
import {
  Compass,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  CheckCircle2,
  Clock,
  ArrowRight,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { Student, Recommendation } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface RecommendationsPageProps {
  student: Student;
  currentUserRole: string;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  student,
  currentUserRole,
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecs();
  }, [student.id]);

  const loadRecs = async () => {
    setLoading(true);
    try {
      const data = await api.getRecommendations(student.id);
      setRecommendations(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (id: string, status: string) => {
    try {
      await api.submitRecommendationFeedback(id, status);
      setRecommendations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, feedbackStatus: status as any } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Recommendation Engine (Section 17)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Personalized Learning Opportunities — {student.firstName}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Transparent scoring formula • Curricular alignment • Evidence citations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <VerifiedBadge source="AI-GENERATED" size="md" />
        </div>
      </div>

      {/* Explainable Scoring Formula Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-[#F0F9FF] to-white border border-[#BAE6FD] shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#0284C7] text-white shrink-0 mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              Deterministic Scoring Formula &amp; Weights
            </h2>
            <p className="font-mono text-xs text-[#0F172A] bg-white px-3 py-1.5 rounded-xl border border-[#BAE6FD] inline-block">
              relevance_score = 0.35 × goal + 0.30 × interest + 0.20 × demonstrated_skill + 0.15 × course_alignment
            </p>
            <p className="text-[11px] text-[#475569] leading-relaxed">
              Every suggested activity shows its complete subscore breakdown. Scores are explainable advisory indicators, never automated educational decrees.
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations Cards */}
      <div className="space-y-6">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E0F2FE]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]">
                    {rec.category}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-[#475569] font-medium">
                    Difficulty: <strong>{rec.difficultyLevel}</strong>
                  </span>
                  <VerifiedBadge source="AI-GENERATED" size="sm" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mt-1">{rec.title}</h3>
                <p className="text-xs text-[#475569] leading-relaxed">{rec.reason}</p>
              </div>

              {/* Relevance Score Pill */}
              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-center shrink-0 min-w-[120px]">
                <span className="text-2xl font-black text-[#0284C7]">
                  {(rec.score * 100).toFixed(0)}%
                </span>
                <span className="text-[10px] uppercase font-bold text-[#475569] block mt-0.5">
                  Relevance Match
                </span>
              </div>
            </div>

            {/* Subscore Decomposition Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-[10px] text-[#475569] block">Goal Alignment (35%)</span>
                <span className="font-bold text-[#0284C7]">
                  {(rec.scoreBreakdown.goalAlignment * 100).toFixed(0)}%
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-[10px] text-[#475569] block">Interest Alignment (30%)</span>
                <span className="font-bold text-[#0284C7]">
                  {(rec.scoreBreakdown.interestAlignment * 100).toFixed(0)}%
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-[10px] text-[#475569] block">Skill Evidence (20%)</span>
                <span className="font-bold text-[#0284C7]">
                  {(rec.scoreBreakdown.skillAlignment * 100).toFixed(0)}%
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-[10px] text-[#475569] block">Development Target (15%)</span>
                <span className="font-bold text-[#0284C7]">
                  {(rec.scoreBreakdown.devGoalAlignment * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Supporting Evidence & Expected Outcome */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="font-bold text-[#0F172A] block mb-1">Supporting Evidence Grounding</span>
                <ul className="space-y-1 text-[#475569]">
                  {rec.supportingEvidence.map((ev, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="font-bold text-[#0F172A] block mb-1">Expected Learning Outcome</span>
                <p className="text-[#475569] leading-relaxed">{rec.expectedOutcome}</p>
                <div className="mt-2 text-[#0284C7] font-semibold">
                  Suggested Action: <span className="font-normal text-[#0F172A]">{rec.suggestedNextStep}</span>
                </div>
              </div>
            </div>

            {/* User Feedback Action Bar */}
            <div className="pt-3 border-t border-[#E0F2FE] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#475569] font-medium">
                Status: <strong className="text-[#0284C7] capitalize">{rec.feedbackStatus.replace('_', ' ')}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleFeedback(rec.id, 'useful')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border font-semibold transition-colors ${
                    rec.feedbackStatus === 'useful'
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Mark Useful</span>
                </button>

                <button
                  onClick={() => handleFeedback(rec.id, 'completed')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border font-semibold transition-colors ${
                    rec.feedbackStatus === 'completed'
                      ? 'bg-[#0284C7] border-[#0284C7] text-white'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Completed</span>
                </button>

                <button
                  onClick={() => handleFeedback(rec.id, 'needs_review')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border font-semibold transition-colors ${
                    rec.feedbackStatus === 'needs_review'
                      ? 'bg-amber-100 border-amber-500 text-amber-800'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Review with Advisor</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
