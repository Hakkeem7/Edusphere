import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Settings,
  Users,
  Database,
  Cpu,
  Clock,
  ArrowLeftRight,
  CheckCircle2,
  FileSpreadsheet,
  AlertTriangle,
  Save,
  Check,
} from 'lucide-react';
import { Institution, User, AuditLog, ProfileTransferRequest } from '../types/index.ts';
import { api } from '../services/api.ts';

export const AdminDashboard: React.FC = () => {
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [transfers, setTransfers] = useState<ProfileTransferRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [llmProvider, setLlmProvider] = useState<'gemini' | 'ollama'>('gemini');
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState('llama3:8b');
  const [retentionDays, setRetentionDays] = useState(365);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [inst, userList, logs, trfs] = await Promise.all([
        api.getInstitutionSettings(),
        api.getAdminUsers(),
        api.getAuditLogs(),
        api.getTransfers(),
      ]);

      if (inst) {
        setInstitution(inst);
        setLlmProvider(inst.llmProvider || 'gemini');
        setOllamaUrl(inst.ollamaBaseUrl || 'http://localhost:11434');
        setOllamaModel(inst.ollamaModel || 'llama3:8b');
        setRetentionDays(inst.dataRetentionDays || 365);
      }
      setUsers(userList || []);
      setAuditLogs(logs || []);
      setTransfers(trfs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveSuccess(false);

    try {
      const updated = await api.updateInstitutionSettings({
        llmProvider,
        ollamaBaseUrl: ollamaUrl,
        ollamaModel,
        dataRetentionDays: retentionDays,
      });
      setInstitution(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      // Reload audit logs to reflect setting update
      const newLogs = await api.getAuditLogs();
      setAuditLogs(newLogs || []);
    } catch (err: any) {
      alert(`Failed to save settings: ${err?.message}`);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateTransfer = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await api.updateTransferStatus(id, status);
      const updated = await api.getTransfers();
      setTransfers(updated || []);
      const newLogs = await api.getAuditLogs();
      setAuditLogs(newLogs || []);
    } catch (err: any) {
      alert(`Transfer update failed: ${err?.message}`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
            Institution Governance Console
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            {institution?.name || 'Apex Horizon Academy'}
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Institutional Code: <strong>{institution?.code}</strong> • Data Sovereignty &amp; Audit Trail
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-semibold text-[#0284C7] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0284C7]" />
            <span>Active LLM: {llmProvider === 'gemini' ? 'Google Gemini 3.8 Flash' : `Local Ollama (${ollamaModel})`}</span>
          </div>
        </div>
      </div>

      {/* Grid: LLM Provider & Institutional Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
            <h3 className="font-bold text-base text-[#0F172A] flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#0284C7]" />
              <span>AI Provider Configuration (Section 13 &amp; 14)</span>
            </h3>
            <span className="text-xs text-slate-500 font-semibold">Dual Provider Orchestration</span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Primary Intelligence Provider
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div
                  onClick={() => setLlmProvider('gemini')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    llmProvider === 'gemini'
                      ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#0284C7]/20'
                      : 'bg-[#F0F9FF] border-[#BAE6FD] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-[#0F172A]">Google Gemini API</span>
                    {llmProvider === 'gemini' && <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />}
                  </div>
                  <p className="text-[11px] text-[#475569]">
                    gemini-3.8-flash with Google Search Grounding &amp; gemini-3.8-flash-tts voice synthesis.
                  </p>
                </div>

                <div
                  onClick={() => setLlmProvider('ollama')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    llmProvider === 'ollama'
                      ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#0284C7]/20'
                      : 'bg-[#F0F9FF] border-[#BAE6FD] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-[#0F172A]">Local Ollama Model</span>
                    {llmProvider === 'ollama' && <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />}
                  </div>
                  <p className="text-[11px] text-[#475569]">
                    On-premise zero-external-egress deployment for air-gapped student privacy environments.
                  </p>
                </div>
              </div>
            </div>

            {llmProvider === 'ollama' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                <div>
                  <label className="block text-xs font-semibold text-amber-900 mb-1">
                    Ollama Base URL
                  </label>
                  <input
                    type="text"
                    value={ollamaUrl}
                    onChange={(e) => setOllamaUrl(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-900 mb-1">
                    Ollama Model Tag
                  </label>
                  <input
                    type="text"
                    value={ollamaModel}
                    onChange={(e) => setOllamaModel(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white text-[#0F172A]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Data Retention Window (Days)
              </label>
              <input
                type="number"
                min="30"
                max="3650"
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full max-w-xs px-3 py-2 text-xs rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A]"
              />
              <span className="text-[11px] text-[#475569] block mt-1">
                Records older than this period are subject to institutional archive policies.
              </span>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-[#E0F2FE]">
              <button
                type="submit"
                disabled={savingSettings}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-all disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingSettings ? 'Saving...' : 'Apply Institutional Settings'}</span>
              </button>
              {saveSuccess && (
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Settings updated &amp; audit logged
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Institution User Accounts */}
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
            <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0284C7]" />
              <span>Authorized Accounts</span>
            </h3>
            <span className="text-xs font-semibold text-[#0284C7]">{users.length} Active</span>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2">
            {users.map((u) => (
              <div key={u.id} className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0F172A]">{u.fullName}</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md bg-white border border-[#BAE6FD] text-[#0284C7]">
                    {u.role}
                  </span>
                </div>
                <span className="text-[11px] text-[#475569] truncate block mt-0.5">{u.email}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Portable Record Transfer Authorizations */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E0F2FE]">
          <div>
            <h3 className="font-bold text-base text-[#0F172A] flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-[#0284C7]" />
              <span>Portable Profile Transfer Governance (Section 24)</span>
            </h3>
            <p className="text-xs text-[#475569]">Inter-institutional profile requests pending administrative authorization</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7]">
            {transfers.length} Total Requests
          </span>
        </div>

        {transfers.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#475569] bg-[#F0F9FF] rounded-2xl border border-dashed border-[#BAE6FD]">
            No inter-institutional transfer requests pending.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F9FF] text-[#475569] uppercase font-semibold text-[11px]">
                <tr>
                  <th className="p-3">Student</th>
                  <th className="p-3">Source School</th>
                  <th className="p-3">Receiving School</th>
                  <th className="p-3">Token</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Administrative Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0F2FE]">
                {transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F0F9FF]/50 transition-colors">
                    <td className="p-3 font-bold text-[#0F172A]">{t.studentName}</td>
                    <td className="p-3 text-[#475569]">{t.sourceInstitutionName}</td>
                    <td className="p-3 text-[#475569]">{t.receivingInstitutionName}</td>
                    <td className="p-3 font-mono text-[11px] text-[#0284C7]">{t.transferToken}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        t.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {t.status === 'pending' ? (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleUpdateTransfer(t.id, 'approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateTransfer(t.id, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Log Trail */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E0F2FE]">
          <div>
            <h3 className="font-bold text-base text-[#0F172A] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-700" />
              <span>Immutable Audit Trail (Section 23 &amp; 31)</span>
            </h3>
            <p className="text-xs text-[#475569]">Real-time security log of grade entries, verifications, transfers, and system mutations</p>
          </div>
          <span className="text-xs text-slate-500 font-mono">{auditLogs.length} events logged</span>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-[#0284C7] text-white">
                    {log.action}
                  </span>
                  <span className="font-semibold text-[#0F172A]">{log.userEmail}</span>
                  <span className="text-[11px] text-slate-400">({log.resourceType})</span>
                </div>
                <p className="text-xs text-[#475569] mt-1">{log.details}</p>
              </div>
              <span className="text-[10px] text-slate-500 font-mono shrink-0">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
