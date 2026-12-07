import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  ShieldCheck,
  Building,
  CheckCircle2,
  Clock,
  PlusCircle,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { Student, ProfileTransferRequest } from '../types/index.ts';
import { api } from '../services/api.ts';

interface TransfersPageProps {
  student: Student;
  currentUserRole: string;
}

export const TransfersPage: React.FC<TransfersPageProps> = ({
  student,
  currentUserRole,
}) => {
  const [transfers, setTransfers] = useState<ProfileTransferRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Request transfer modal
  const [showModal, setShowModal] = useState(false);
  const [receivingInstitutionId, setReceivingInstitutionId] = useState('inst-2');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadTransfers();
  }, [student.id]);

  const loadTransfers = async () => {
    setLoading(true);
    try {
      const data = await api.getTransfers();
      setTransfers(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage(null);

    try {
      const res = await api.requestTransfer({
        studentId: student.id,
        receivingInstitutionId,
        notes,
      });
      setSuccessMessage(`Transfer request initiated with security token: ${res.transferToken}`);
      setShowModal(false);
      setNotes('');
      loadTransfers();
    } catch (err: any) {
      alert(`Transfer request failed: ${err?.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Inter-Institutional Portability (Section 24)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Portable Profile Transfers
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Cryptographic transfer tokens • Preserving verified provenance across school boundaries
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Initiate Record Transfer</span>
        </button>
      </div>

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Protocol Explanation Card */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <h2 className="font-bold text-sm text-[#0F172A] mb-2 flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-[#0284C7]" />
          <span>EduSphere Authorized Transfer Workflow</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs mt-3">
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="font-bold text-[#0284C7] block mb-1">1. Student / Guardian Consent</span>
            <p className="text-[#475569]">
              The record owner initiates a transfer request and specifies the eligible receiving institution.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="font-bold text-[#0284C7] block mb-1">2. Source Registrar Approval</span>
            <p className="text-[#475569]">
              Academic deans at the source institution review and cryptographically authorize eligible transcripts.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="font-bold text-[#0284C7] block mb-1">3. Receiving Sync</span>
            <p className="text-[#475569]">
              Receiving school imports the verified portfolio with immutable timestamps and original faculty signatures.
            </p>
          </div>
        </div>
      </div>

      {/* Transfers Table */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
          <h3 className="font-bold text-base text-[#0F172A]">Transfer History &amp; Active Requests</h3>
          <span className="text-xs text-slate-500 font-mono">{transfers.length} records</span>
        </div>

        {transfers.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] bg-[#F0F9FF] rounded-2xl border border-dashed border-[#BAE6FD]">
            No transfers on record.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F9FF] text-[#475569] uppercase font-semibold text-[10px]">
                <tr>
                  <th className="p-3">Transfer Token</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Source School</th>
                  <th className="p-3">Destination School</th>
                  <th className="p-3">Request Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0F2FE]">
                {transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F0F9FF]/40">
                    <td className="p-3 font-mono font-bold text-[#0284C7]">{t.transferToken}</td>
                    <td className="p-3 font-semibold text-[#0F172A]">{t.studentName}</td>
                    <td className="p-3 text-[#475569]">{t.sourceInstitutionName}</td>
                    <td className="p-3 text-[#475569]">{t.receivingInstitutionName}</td>
                    <td className="p-3 text-[#475569]">{new Date(t.requestDate).toLocaleDateString()}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          t.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transfer Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#BAE6FD] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
              <h3 className="font-bold text-base text-[#0F172A]">Initiate Profile Portability Transfer</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestTransfer} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Student Context</label>
                <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#0F172A]">
                  <strong>{student.firstName} {student.lastName}</strong> ({student.studentIdNumber})
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Destination Educational Institution
                </label>
                <select
                  value={receivingInstitutionId}
                  onChange={(e) => setReceivingInstitutionId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
                >
                  <option value="inst-2">Riverdale Preparatory Institute (RIVER-02)</option>
                  <option value="inst-1">Apex Horizon Academy of Science &amp; Tech (APEX-01)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Transfer Purpose &amp; Academic Program Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Relocation transfer for Grade 12 STEM advanced placement honors."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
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
                  {submitting ? 'Generating Token...' : 'Submit Transfer Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
