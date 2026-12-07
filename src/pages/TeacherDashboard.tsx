import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  PlusCircle,
  FileText,
  Search,
  Filter,
  Eye,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { Student, AcademicRecord, SkillRecord, Recommendation } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface TeacherDashboardProps {
  teacherName: string;
  onSelectStudent: (student: Student) => void;
  onNavigate: (page: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  teacherName,
  onSelectStudent,
  onNavigate,
}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [pendingSkills, setPendingSkills] = useState<SkillRecord[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick mark entry modal state
  const [showAddGradeModal, setShowAddGradeModal] = useState(false);
  const [subject, setSubject] = useState('AP Computer Science A');
  const [assessmentName, setAssessmentName] = useState('');
  const [score, setScore] = useState<number | ''>('');
  const [maxScore, setMaxScore] = useState<number | ''>(100);
  const [term, setTerm] = useState('Fall 2024');
  const [notes, setNotes] = useState('');
  const [submittingGrade, setSubmittingGrade] = useState(false);
  const [gradeMessage, setGradeMessage] = useState<string | null>(null);

  // Faculty Observation state
  const [observationText, setObservationText] = useState('');
  const [observationCategory, setObservationCategory] = useState('Computer Science & Robotics');
  const [submittingObs, setSubmittingObs] = useState(false);
  const [obsMessage, setObsMessage] = useState<string | null>(null);

  useEffect(() => {
    loadTeacherData();
  }, []);

  const loadTeacherData = async () => {
    setLoading(true);
    try {
      const studentList = await api.getStudents();
      setStudents(studentList);
      if (studentList.length > 0) {
        const activeId = studentList[0].id;
        setSelectedStudentId(activeId);
        loadStudentDetails(activeId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStudentDetails = async (id: string) => {
    try {
      const [recs, skls, recmds] = await Promise.all([
        api.getAcademics(id),
        api.getSkills(id),
        api.getRecommendations(id),
      ]);
      setRecords(recs || []);
      setPendingSkills((skls || []).filter((s) => s.status === 'pending' || s.source === 'STUDENT-REPORTED'));
      setRecommendations(recmds || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStudentChange = (id: string) => {
    setSelectedStudentId(id);
    const chosen = students.find((s) => s.id === id);
    if (chosen) onSelectStudent(chosen);
    loadStudentDetails(id);
  };

  const handleVerifySkill = async (skillId: string) => {
    try {
      await api.verifySkill(skillId);
      setPendingSkills((prev) => prev.filter((s) => s.id !== skillId));
      loadStudentDetails(selectedStudentId);
    } catch (err: any) {
      alert(`Verification failed: ${err?.message || 'Error'}`);
    }
  };

  const handleAddAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || score === '' || maxScore === '' || !assessmentName) return;
    setSubmittingGrade(true);
    setGradeMessage(null);

    try {
      await api.addAcademicRecord({
        studentId: selectedStudentId,
        subject,
        assessmentName,
        score: Number(score),
        maxScore: Number(maxScore),
        term,
        notes,
      });
      setGradeMessage('Assessment score officially certified and saved to academic records.');
      setAssessmentName('');
      setScore('');
      setNotes('');
      loadStudentDetails(selectedStudentId);
      setTimeout(() => setShowAddGradeModal(false), 2000);
    } catch (err: any) {
      setGradeMessage(`Error: ${err?.message || 'Failed to record grade'}`);
    } finally {
      setSubmittingGrade(false);
    }
  };

  const handleAddObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!observationText.trim() || !selectedStudentId) return;
    setSubmittingObs(true);
    setObsMessage(null);

    try {
      await api.addInterest({
        studentId: selectedStudentId,
        category: observationCategory,
        interestName: observationText.trim(),
        proficiencyLevel: 'Passionate',
      });
      setObsMessage('Faculty observation authenticated with TEACHER-OBSERVED provenance.');
      setObservationText('');
      setTimeout(() => setObsMessage(null), 3000);
    } catch (err: any) {
      setObsMessage(`Error: ${err?.message}`);
    } finally {
      setSubmittingObs(false);
    }
  };

  const activeStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200">
            Faculty Console
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Educator Workspace — {teacherName}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Authorized Class Roster • AP Computer Science &amp; STEM Department
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddGradeModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Enter Assessment Mark</span>
          </button>
        </div>
      </div>

      {/* Student Roster Selector & Class Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 p-5 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E0F2FE]">
            <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0284C7]" />
              <span>Assigned Roster</span>
            </h3>
            <span className="text-xs text-slate-500 font-semibold">{students.length} Students</span>
          </div>

          <div className="space-y-2">
            {students.map((stu) => {
              const isSelected = stu.id === selectedStudentId;
              return (
                <div
                  key={stu.id}
                  onClick={() => handleStudentChange(stu.id)}
                  className={`p-3 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-[#E0F2FE] border-[#0284C7] shadow-xs'
                      : 'bg-[#F0F9FF] border-[#BAE6FD] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">
                      {stu.firstName} {stu.lastName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#0284C7]">
                      GPA {stu.currentGpa}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mt-0.5 flex justify-between">
                    <span>{stu.gradeLevel}</span>
                    <span>{stu.studentIdNumber}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Student Faculty Detail Panel */}
        <div className="lg:col-span-3 space-y-6">
          {activeStudent && (
            <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
              <div className="flex flex-wrap items-center justify-between pb-4 border-b border-[#E0F2FE] gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center font-bold text-base">
                    {activeStudent.firstName[0]}{activeStudent.lastName[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-[#0F172A]">
                        {activeStudent.firstName} {activeStudent.lastName}
                      </h2>
                      <VerifiedBadge source="VERIFIED FACT" size="sm" />
                    </div>
                    <p className="text-xs text-[#475569]">
                      ID: {activeStudent.studentIdNumber} • Attendance: {activeStudent.attendanceRate}% • Guardian: {activeStudent.guardianName || 'Authorized Contact'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('profile')}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#BAE6FD] text-[#0284C7] hover:bg-[#F0F9FF] transition-colors"
                >
                  Inspect Full 13-Section Profile →
                </button>
              </div>

              {/* Pending Evidence Requiring Faculty Verification */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>Portfolio Evidence Requiring Faculty Verification ({pendingSkills.length})</span>
                  </h4>
                  <span className="text-[11px] text-slate-500">Official Certification Workflow</span>
                </div>

                {pendingSkills.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-dashed border-[#BAE6FD] text-xs text-[#475569] text-center">
                    All submitted portfolio artifacts and competencies for this student are fully verified.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingSkills.map((skl) => (
                      <div key={skl.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-[#0F172A]">{skl.skillName}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                              Pending Review
                            </span>
                          </div>
                          {skl.evidenceTitle && (
                            <p className="text-xs text-[#475569] mt-1">
                              Evidence Artifact: <strong className="text-[#0284C7]">{skl.evidenceTitle}</strong>
                            </p>
                          )}
                          {skl.evidenceUrl && (
                            <a
                              href={skl.evidenceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-[#0284C7] hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <span>View Linked Repository / File</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <button
                          onClick={() => handleVerifySkill(skl.id)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Certify as Verified Fact</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Enter Teacher Observation Form */}
              <div className="mt-8 pt-6 border-t border-[#E0F2FE]">
                <h4 className="font-bold text-sm text-[#0F172A] mb-1">
                  Add Faculty Qualitative Observation
                </h4>
                <p className="text-xs text-[#475569] mb-3">
                  Direct observations will be attached with <strong className="text-purple-700 font-semibold">TEACHER-OBSERVED</strong> provenance.
                </p>

                {obsMessage && (
                  <div className="mb-3 p-3 rounded-xl bg-purple-50 text-purple-700 text-xs border border-purple-200">
                    {obsMessage}
                  </div>
                )}

                <form onSubmit={handleAddObservation} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">Observation Category</label>
                      <select
                        value={observationCategory}
                        onChange={(e) => setObservationCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                      >
                        <option value="Computer Science &amp; Robotics">Computer Science &amp; Robotics</option>
                        <option value="Mathematics &amp; Problem Solving">Mathematics &amp; Problem Solving</option>
                        <option value="Leadership &amp; Collaboration">Leadership &amp; Collaboration</option>
                        <option value="Communication &amp; Documentation">Communication &amp; Documentation</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">Observation Summary</label>
                      <input
                        type="text"
                        required
                        value={observationText}
                        onChange={(e) => setObservationText(e.target.value)}
                        placeholder="e.g., Demonstrated outstanding peer-mentorship in algorithm debugging workshop."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingObs}
                      className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {submittingObs ? 'Recording...' : 'Attach Faculty Observation'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Grade Assessment Modal */}
      {showAddGradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#BAE6FD] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#0284C7]" />
                <h3 className="font-bold text-base text-[#0F172A]">Enter Official Assessment Grade</h3>
              </div>
              <button
                onClick={() => setShowAddGradeModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {gradeMessage && (
              <div className={`p-3 rounded-xl text-xs ${gradeMessage.includes('Error') ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                {gradeMessage}
              </div>
            )}

            <form onSubmit={handleAddAssessment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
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
                  placeholder="e.g. Midterm Examination / Algorithm Lab Practicum"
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
                    placeholder="94"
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

              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Provenance</label>
                  <div className="pt-1.5">
                    <VerifiedBadge source="VERIFIED FACT" size="sm" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Curricular Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes regarding mastery, rubric, or lab performance."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E0F2FE]">
                <button
                  type="button"
                  onClick={() => setShowAddGradeModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingGrade}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl shadow-xs disabled:opacity-50"
                >
                  {submittingGrade ? 'Recording...' : 'Commit Verified Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
