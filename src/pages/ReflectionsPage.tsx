import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  PlusCircle,
  Calendar,
  Lock,
  Globe,
  Tag,
  Sparkles,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Student, StudentReflection } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface ReflectionsPageProps {
  student: Student;
  currentUserRole: string;
}

export const ReflectionsPage: React.FC<ReflectionsPageProps> = ({
  student,
  currentUserRole,
}) => {
  const [reflections, setReflections] = useState<StudentReflection[]>([]);
  const [loading, setLoading] = useState(true);

  // New entry modal state
  const [showModal, setShowModal] = useState(false);
  const [whatLearned, setWhatLearned] = useState('');
  const [whatDifficult, setWhatDifficult] = useState('');
  const [whatEnjoyed, setWhatEnjoyed] = useState('');
  const [whatCompleted, setWhatCompleted] = useState('');
  const [skillToImprove, setSkillToImprove] = useState('');
  const [nextGoal, setNextGoal] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['programming']);
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const availableTags = [
    'programming',
    'mathematics',
    'science',
    'creativity',
    'teamwork',
    'communication',
  ];

  useEffect(() => {
    loadReflections();
  }, [student.id]);

  const loadReflections = async () => {
    setLoading(true);
    try {
      const data = await api.getReflections(student.id);
      setReflections(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTag = (t: string) => {
    if (selectedTags.includes(t)) {
      setSelectedTags(selectedTags.filter((tag) => tag !== t));
    } else {
      setSelectedTags([...selectedTags, t]);
    }
  };

  const handleCreateReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatLearned.trim()) return;
    setSubmitting(true);

    try {
      await api.addReflection({
        studentId: student.id,
        whatLearned,
        whatDifficult,
        whatEnjoyed,
        whatCompleted,
        skillToImprove,
        nextGoal,
        tags: selectedTags,
        isPrivate,
      });

      setShowModal(false);
      setWhatLearned('');
      setWhatDifficult('');
      setWhatEnjoyed('');
      setWhatCompleted('');
      setSkillToImprove('');
      setNextGoal('');
      loadReflections();
    } catch (err: any) {
      alert(`Failed to save reflection: ${err?.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reflection?')) return;
    try {
      await api.deleteReflection(id);
      setReflections((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      alert(`Delete failed: ${err?.message}`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Student Journal Module (Section 8)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Learning Reflections — {student.firstName} {student.lastName}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Metacognitive journals • Self-direction • Privacy-preserving diary vault
          </p>
        </div>

        {currentUserRole === 'student' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Write Daily Reflection</span>
          </button>
        )}
      </div>

      {/* Privacy Guarantee Card */}
      <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
        <div className="text-xs text-[#475569] leading-relaxed">
          <strong className="text-[#0F172A] font-semibold">Privacy Policy Guarantee (Section 8 &amp; 31):</strong> Student reflections marked as private are encrypted and strictly shielded from parents and teachers. Journal entries are never used for psychological profiling or covert behavioral scoring.
        </div>
      </div>

      {/* Reflections Timeline Grid */}
      <div className="space-y-4">
        {reflections.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#475569] bg-white rounded-3xl border border-dashed border-[#BAE6FD]">
            No reflections recorded yet. Click "Write Daily Reflection" to start your journal.
          </div>
        ) : (
          reflections.map((ref) => (
            <div
              key={ref.id}
              className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs hover:shadow-md transition-shadow space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E0F2FE]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-[#0F172A]">{ref.date}</span>
                    <span className="text-[11px] text-[#475569] block">Student Self-Reflection Entry</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {ref.isPrivate ? (
                    <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                      <Lock className="w-3 h-3 text-slate-500" /> Private to Student
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-300">
                      <Globe className="w-3 h-3 text-[#0284C7]" /> Shared with Academic Team
                    </span>
                  )}
                  <VerifiedBadge source="STUDENT-REPORTED" size="sm" />

                  {currentUserRole === 'student' && (
                    <button
                      onClick={() => handleDelete(ref.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors ml-2"
                      title="Delete reflection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 6 Structured Prompts Responses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What did I learn today?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.whatLearned}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What did I find difficult?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.whatDifficult || 'Nothing notable encountered today.'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What activity did I enjoy?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.whatEnjoyed || 'Engaged with practical problems.'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What did I complete?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.whatCompleted || 'Completed scheduled exercises.'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What skill do I want to improve?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.skillToImprove || 'Continuing practice.'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                  <span className="font-bold text-[#0284C7] block mb-1">What is my next goal?</span>
                  <p className="text-[#0F172A] leading-relaxed">{ref.nextGoal || 'Targeting next milestone.'}</p>
                </div>
              </div>

              {/* Tags and AI observation */}
              <div className="pt-3 border-t border-[#E0F2FE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#475569] font-medium mr-1 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-[#0284C7]" /> Tags:
                  </span>
                  {ref.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                {ref.aiObservation && (
                  <div className="text-[11px] text-[#475569] bg-amber-50/70 border border-amber-200 px-3 py-1 rounded-xl flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>AI Observation (Tentative): {ref.aiObservation}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Write Daily Reflection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 border border-[#BAE6FD] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#0284C7]" />
                <h3 className="font-bold text-base text-[#0F172A]">New Learning Reflection</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReflection} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  1. What did I learn today? *
                </label>
                <textarea
                  required
                  rows={2}
                  value={whatLearned}
                  onChange={(e) => setWhatLearned(e.target.value)}
                  placeholder="e.g. Explored dynamic programming memoization for knapsack optimization."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  2. What did I find difficult?
                </label>
                <textarea
                  rows={2}
                  value={whatDifficult}
                  onChange={(e) => setWhatDifficult(e.target.value)}
                  placeholder="e.g. Keeping track of the 2D table boundary conditions."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    3. What activity did I enjoy?
                  </label>
                  <input
                    type="text"
                    value={whatEnjoyed}
                    onChange={(e) => setWhatEnjoyed(e.target.value)}
                    placeholder="e.g. Profiling execution speedup"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    4. What did I complete?
                  </label>
                  <input
                    type="text"
                    value={whatCompleted}
                    onChange={(e) => setWhatCompleted(e.target.value)}
                    placeholder="e.g. Implemented 5 test fixtures"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    5. What skill do I want to improve?
                  </label>
                  <input
                    type="text"
                    value={skillToImprove}
                    onChange={(e) => setSkillToImprove(e.target.value)}
                    placeholder="e.g. Space complexity reduction"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    6. What is my next goal?
                  </label>
                  <input
                    type="text"
                    value={nextGoal}
                    onChange={(e) => setNextGoal(e.target.value)}
                    placeholder="e.g. Submit optimization code"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>
              </div>

              {/* Tags Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Categorical Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleToggleTag(tag)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                          isSelected
                            ? 'bg-[#0284C7] text-white border-[#0284C7]'
                            : 'bg-[#F0F9FF] text-[#475569] border-[#BAE6FD] hover:bg-[#E0F2FE]'
                        }`}
                      >
                        #{tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Privacy Toggle */}
              <div className="p-3 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#0F172A] block">Keep Reflection Private</span>
                  <span className="text-[11px] text-[#475569]">
                    Shield from parents &amp; faculty in your personal vault.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-4 h-4 text-[#0284C7] rounded-sm focus:ring-[#0284C7]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E0F2FE]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Reflection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
