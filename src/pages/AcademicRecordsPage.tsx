import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Filter,
  PlusCircle,
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  Trash2,
  Search,
} from 'lucide-react';
import { Student, AcademicRecord } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';
import { AcademicTrendsChart, SubjectPerformanceChart } from '../components/charts/AcademicCharts.tsx';

interface AcademicRecordsPageProps {
  student: Student;
  currentUserRole: string;
}

export const AcademicRecordsPage: React.FC<AcademicRecordsPageProps> = ({
  student,
  currentUserRole,
}) => {
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [selectedTerm, setSelectedTerm] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Add assessment modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [assessmentName, setAssessmentName] = useState('');
  const [score, setScore] = useState<number | ''>('');
  const [maxScore, setMaxScore] = useState<number | ''>(100);
  const [term, setTerm] = useState('Fall 2024');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAcademics();
  }, [student.id]);

  const loadAcademics = async () => {
    setLoading(true);
    try {
      const data = await api.getAcademics(student.id);
      setRecords(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numScore = Number(score);
    const numMaxScore = Number(maxScore);

    if (numMaxScore <= 0) {
      setFormError('Maximum score must be greater than zero.');
      return;
    }
    if (numScore < 0 || numScore > numMaxScore) {
      setFormError(`Score must be between 0 and ${numMaxScore}.`);
      return;
    }

    setSubmitting(true);
    try {
      await api.addAcademicRecord({
        studentId: student.id,
        subject: subject.trim(),
        assessmentName: assessmentName.trim(),
        score: numScore,
        maxScore: numMaxScore,
        term,
        notes,
      });
      setShowAddModal(false);
      setSubject('');
      setAssessmentName('');
      setScore('');
      loadAcademics();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to record assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this academic record?')) return;
    try {
      await api.deleteAcademicRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      alert(`Delete failed: ${err?.message}`);
    }
  };

  const subjects = Array.from(new Set(records.map((r) => r.subject)));
  const terms = Array.from(new Set(records.map((r) => r.term)));

  const filteredRecords = records.filter((r) => {
    const matchSubject = selectedSubject === 'ALL' || r.subject === selectedSubject;
    const matchTerm = selectedTerm === 'ALL' || r.term === selectedTerm;
    const matchQuery =
      searchQuery === '' ||
      r.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.assessmentName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchTerm && matchQuery;
  });

  const totalPct = records.reduce((acc, c) => acc + c.percentage, 0);
  const overallAvg = records.length > 0 ? (totalPct / records.length).toFixed(1) : '0';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Academic Registry Module (Section 9)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Academic Records — {student.firstName} {student.lastName}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Deterministic percentage metrics • Verified school assessments
          </p>
        </div>

        <div className="flex items-center gap-3">
          {(currentUserRole === 'teacher' || currentUserRole === 'admin') && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Assessment</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <span className="text-xs font-semibold text-[#475569]">Overall Average Score</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0284C7]">{overallAvg}%</span>
            <span className="text-xs font-semibold text-emerald-700">GPA {student.currentGpa}</span>
          </div>
          <div className="mt-2">
            <VerifiedBadge source="VERIFIED FACT" size="sm" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <span className="text-xs font-semibold text-[#475569]">Total Evaluations</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#0F172A]">{records.length}</span>
            <span className="text-xs text-[#475569]">Certified Marks</span>
          </div>
          <p className="text-[11px] text-[#475569] mt-2">Across {subjects.length} unique subject areas</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs">
          <span className="text-xs font-semibold text-[#475569]">Transcript Provenance</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-sm font-bold text-[#0F172A] truncate">
              {student.institutionName}
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Fully Authenticated
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <h3 className="font-bold text-sm text-[#0F172A] mb-1">Chronological Trajectory</h3>
          <p className="text-xs text-[#475569] mb-4">Calculated deterministically from assessment percentages</p>
          <AcademicTrendsChart records={records} />
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
          <h3 className="font-bold text-sm text-[#0F172A] mb-1">Subject Performance Distribution</h3>
          <p className="text-xs text-[#475569] mb-4">Cumulative average score by course</p>
          <SubjectPerformanceChart records={records} />
        </div>
      </div>

      {/* Records Table with Filters */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E0F2FE]">
          <div>
            <h3 className="font-bold text-base text-[#0F172A]">Detailed Academic Ledger</h3>
            <p className="text-xs text-[#475569]">Individual assessment grades and percentage calculations</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Subject Filter */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-xs font-medium text-[#0F172A]"
            >
              <option value="ALL">All Subjects ({subjects.length})</option>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {/* Term Filter */}
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-xs font-medium text-[#0F172A]"
            >
              <option value="ALL">All Terms ({terms.length})</option>
              {terms.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] bg-[#F0F9FF] rounded-2xl border border-dashed border-[#BAE6FD]">
            No assessment records match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F9FF] text-[#475569] uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Assessment Name</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Percentage</th>
                  <th className="p-3">Term</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Provenance</th>
                  {(currentUserRole === 'teacher' || currentUserRole === 'admin') && (
                    <th className="p-3 text-right">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0F2FE]">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F0F9FF]/40 transition-colors">
                    <td className="p-3 font-bold text-[#0F172A]">{r.subject}</td>
                    <td className="p-3 text-[#475569]">
                      <div>{r.assessmentName}</div>
                      {r.notes && <div className="text-[10px] text-slate-400 mt-0.5">{r.notes}</div>}
                    </td>
                    <td className="p-3 font-semibold text-[#0F172A]">{r.score} / {r.maxScore}</td>
                    <td className="p-3">
                      <span className="font-extrabold text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded-md">
                        {r.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3 text-[#475569]">{r.term}</td>
                    <td className="p-3 text-[#475569]">{r.assessmentDate}</td>
                    <td className="p-3">
                      <VerifiedBadge source={r.verificationStatus} size="sm" />
                    </td>
                    {(currentUserRole === 'teacher' || currentUserRole === 'admin') && (
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                          title="Remove assessment mark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Assessment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#BAE6FD] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
              <h3 className="font-bold text-base text-[#0F172A]">Add Verified Academic Assessment</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddAssessment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. AP Calculus BC"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Assessment Name</label>
                <input
                  type="text"
                  required
                  value={assessmentName}
                  onChange={(e) => setAssessmentName(e.target.value)}
                  placeholder="e.g. Taylor Series Exam"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Score Obtained</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={score}
                    onChange={(e) => setScore(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="92"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Max Score</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={maxScore}
                    onChange={(e) => setMaxScore(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="100"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Academic Term</label>
                <select
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                >
                  <option value="Fall 2024">Fall 2024</option>
                  <option value="Spring 2024">Spring 2024</option>
                  <option value="Fall 2023">Fall 2023</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mastery notes, rubric specifics..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E0F2FE]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Recording...' : 'Add Verified Mark'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
