import React, { useState, useEffect } from 'react';
import {
  Award,
  ShieldCheck,
  PlusCircle,
  ExternalLink,
  Check,
  Clock,
  User,
  Eye,
  Filter,
} from 'lucide-react';
import { Student, SkillRecord } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface SkillsPortfolioPageProps {
  student: Student;
  currentUserRole: string;
}

export const SkillsPortfolioPage: React.FC<SkillsPortfolioPageProps> = ({
  student,
  currentUserRole,
}) => {
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Add skill modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState('Programming & Software');
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSkills();
  }, [student.id]);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const data = await api.getSkills(student.id);
      setSkills(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setSubmitting(true);

    try {
      await api.addSkill({
        studentId: student.id,
        skillName: skillName.trim(),
        category,
        evidenceTitle: evidenceTitle.trim(),
        evidenceUrl: evidenceUrl.trim(),
      });
      setShowAddModal(false);
      setSkillName('');
      setEvidenceTitle('');
      setEvidenceUrl('');
      loadSkills();
    } catch (err: any) {
      alert(`Failed to add skill: ${err?.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (id: string) => {
    try {
      await api.verifySkill(id);
      loadSkills();
    } catch (err: any) {
      alert(`Verification failed: ${err?.message}`);
    }
  };

  const verifiedSkills = skills.filter((s) => s.status === 'verified');
  const selfReportedSkills = skills.filter((s) => s.status !== 'verified');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Portfolio &amp; Competencies Module (Section 10)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Skills Portfolio — {student.firstName} {student.lastName}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Separating evidence-backed certified competencies from self-reported exploratory skills
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Portfolio Competency</span>
        </button>
      </div>

      {/* Section 1: Certified Verified Evidence-Backed Skills */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Evidence-Backed Verified Skills ({verifiedSkills.length})</span>
            </h2>
            <p className="text-xs text-[#475569]">Officially certified by faculty after code / artifact evaluation</p>
          </div>
          <VerifiedBadge source="VERIFIED FACT" size="sm" />
        </div>

        {verifiedSkills.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] bg-[#F0F9FF] rounded-2xl border border-dashed border-[#BAE6FD]">
            No faculty-certified skills on record yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verifiedSkills.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-emerald-300 shadow-2xs space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded-md">
                      {s.category}
                    </span>
                    <h3 className="font-bold text-sm text-[#0F172A] mt-1">{s.skillName}</h3>
                  </div>
                  <VerifiedBadge source="VERIFIED FACT" size="sm" />
                </div>

                {s.evidenceTitle && (
                  <p className="text-xs text-[#475569]">
                    Evidence: <strong className="text-[#0F172A]">{s.evidenceTitle}</strong>
                  </p>
                )}

                {s.evidenceUrl && (
                  <a
                    href={s.evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#0284C7] hover:underline flex items-center gap-1"
                  >
                    <span>View Repository Artifact</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {s.verifiedTeacherName && (
                  <div className="pt-2 border-t border-[#BAE6FD]/40 text-[11px] text-emerald-800 font-semibold flex items-center justify-between">
                    <span>✓ Certified by {s.verifiedTeacherName}</span>
                    <span className="text-[10px] text-[#475569] font-normal">
                      {s.verifiedAt ? new Date(s.verifiedAt).toLocaleDateString() : 'Verified'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Self-Reported & Pending Skills */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <User className="w-5 h-5 text-[#0284C7]" />
              <span>Self-Reported &amp; Exploratory Skills ({selfReportedSkills.length})</span>
            </h2>
            <p className="text-xs text-[#475569]">Added by student; awaiting teacher verification</p>
          </div>
          <VerifiedBadge source="STUDENT-REPORTED" size="sm" />
        </div>

        {selfReportedSkills.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] bg-[#F0F9FF] rounded-2xl border border-dashed border-[#BAE6FD]">
            No unverified skills pending.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selfReportedSkills.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded-md">
                      {s.category}
                    </span>
                    <h3 className="font-bold text-sm text-[#0F172A] mt-1">{s.skillName}</h3>
                  </div>
                  <VerifiedBadge source="STUDENT-REPORTED" size="sm" />
                </div>

                {s.evidenceTitle && (
                  <p className="text-xs text-[#475569]">
                    Evidence: <strong className="text-[#0F172A]">{s.evidenceTitle}</strong>
                  </p>
                )}

                {s.evidenceUrl && (
                  <a
                    href={s.evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#0284C7] hover:underline flex items-center gap-1"
                  >
                    <span>View Repository Artifact</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {(currentUserRole === 'teacher' || currentUserRole === 'admin') && (
                  <div className="pt-2 border-t border-[#BAE6FD]/40 flex justify-end">
                    <button
                      onClick={() => handleVerify(s.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Certify Evidence</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Portfolio Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#BAE6FD] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
              <h3 className="font-bold text-base text-[#0F172A]">Add Portfolio Competency</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Competency Name *</label>
                <input
                  type="text"
                  required
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="e.g. Embedded C++ Firmware Architecture"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                >
                  <option value="Programming &amp; Software">Programming &amp; Software</option>
                  <option value="Hardware &amp; Systems">Hardware &amp; Systems</option>
                  <option value="Mathematics &amp; Science">Mathematics &amp; Science</option>
                  <option value="Design &amp; Engineering">Design &amp; Engineering</option>
                  <option value="Communication &amp; Leadership">Communication &amp; Leadership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Supporting Evidence Title (Project, Competition, Paper)
                </label>
                <input
                  type="text"
                  value={evidenceTitle}
                  onChange={(e) => setEvidenceTitle(e.target.value)}
                  placeholder="e.g. State Science Fair Autonomous Drone Script"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Evidence Artifact URL / File Reference
                </label>
                <input
                  type="text"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://github.com/... or school cloud folder link"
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
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-xl shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Save Competency'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
