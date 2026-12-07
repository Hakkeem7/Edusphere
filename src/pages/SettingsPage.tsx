import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldCheck,
  Cpu,
  Lock,
  RefreshCw,
  Database,
  Building,
  User,
  Check,
  AlertCircle,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import { User as UserType } from '../types/index.ts';
import { api } from '../services/api.ts';
import { useTheme } from '../context/ThemeContext.tsx';

interface SettingsPageProps {
  currentUser: UserType;
  onRefreshSession: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  currentUser,
  onRefreshSession,
}) => {
  const { theme, setTheme } = useTheme();
  const [institution, setInstitution] = useState<any>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getInstitutionSettings()
      .then((res) => setInstitution(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleResetDemo = async () => {
    if (!confirm('Reset all demonstration database records back to the original clean state?')) return;
    try {
      await api.resetSeedData();
      setResetMessage('Demonstration database has been restored to factory seed state.');
      onRefreshSession();
      setTimeout(() => setResetMessage(null), 4000);
    } catch (err: any) {
      alert(`Reset failed: ${err?.message}`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Governance &amp; Environment (Section 24 &amp; 31)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            System Settings &amp; Privacy Policies
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Security controls • LLM model runtime • Ethical AI principles
          </p>
        </div>
      </div>

      {resetMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{resetMessage}</span>
        </div>
      )}

      {/* Account Profile Details */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
          <User className="w-5 h-5 text-[#0284C7]" />
          <span>Authenticated Account Credentials</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="text-[11px] text-[#475569] block">Full Name</span>
            <strong className="text-sm text-[#0F172A] mt-0.5 block">{currentUser.fullName}</strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="text-[11px] text-[#475569] block">Email Identifier</span>
            <strong className="text-sm text-[#0F172A] mt-0.5 block">{currentUser.email}</strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="text-[11px] text-[#475569] block">Assigned Role</span>
            <span className="inline-block mt-0.5 px-2.5 py-0.5 text-xs font-bold rounded-md bg-[#0284C7] text-white uppercase">
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>

      {/* Global Theme & Appearance (Light vs High-Contrast Dark Mode) */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#0284C7]" />
            <span>Application Appearance &amp; Contrast Theme</span>
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7]">
            Active: {theme === 'dark' ? 'High-Contrast Dark Mode' : 'Atmospheric Light Mode'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              theme === 'light'
                ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#0284C7]/20 shadow-xs'
                : 'bg-[#F0F9FF] border-[#BAE6FD] hover:bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                  <Sun className="w-4 h-4" />
                </div>
                <strong className="text-xs font-bold text-[#0F172A]">Atmospheric Sky Light</strong>
              </div>
              {theme === 'light' && <Check className="w-4 h-4 text-[#0284C7]" />}
            </div>
            <p className="text-[11px] text-[#475569]">
              Signature daytime sky palette with soft morning cyan glows (#F0F9FF) and deep navy typography.
            </p>
          </div>

          <div
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              theme === 'dark'
                ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#0284C7]/20 shadow-xs'
                : 'bg-[#F0F9FF] border-[#BAE6FD] hover:bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-sky-900 text-[#38BDF8]">
                  <Moon className="w-4 h-4" />
                </div>
                <strong className="text-xs font-bold text-[#0F172A]">High-Contrast Dark</strong>
              </div>
              {theme === 'dark' && <Check className="w-4 h-4 text-[#0284C7]" />}
            </div>
            <p className="text-[11px] text-[#475569]">
              Deep midnight background (#070F1E) with high-contrast surfaces, luminous cyan accents, and reduced eye strain.
            </p>
          </div>
        </div>
      </div>

      {/* LLM & AI Engine Status */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#0284C7]" />
          <span>AI Engine &amp; Speech Runtime (Sections 13 &amp; 14)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#0284C7]">Text &amp; Search Grounding Model</span>
            <strong className="text-sm text-[#0F172A] block">gemini-3.8-flash (Hosted Provider)</strong>
            <p className="text-[11px] text-[#475569]">
              Grounded with real-time Google Search and backend tool authorization.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#0284C7]">Voice &amp; Speech TTS Model</span>
            <strong className="text-sm text-[#0F172A] block">gemini-3.8-flash-tts (Hosted Audio)</strong>
            <p className="text-[11px] text-[#475569]">
              High-fidelity voice synthesis with Kore prebuilt voice configuration.
            </p>
          </div>
        </div>

        {institution?.llmProvider === 'ollama' && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Ollama Local Mode Active:</strong> Running on {institution.ollamaBaseUrl} with model {institution.ollamaModel}.
          </div>
        )}
      </div>

      {/* Ethical AI & Privacy Constitution */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Privacy by Design &amp; Responsible EdTech Principles (Section 31)</span>
        </h2>

        <div className="space-y-2 text-xs text-[#475569] leading-relaxed">
          <p>
            • <strong>Data Minimization:</strong> Only academic and developmental portfolio records necessary for verified education are processed.
          </p>
          <p>
            • <strong>Zero Covert Surveillance:</strong> No webcams, emotion tracking, or invasive behavioral telemetry are permitted or deployed.
          </p>
          <p>
            • <strong>No Automated Gatekeeping:</strong> EduSphere AI provides explainable guidance and transparent formulas. Consequential placement or admissions decisions remain strictly with authorized human educators.
          </p>
          <p>
            • <strong>Private Diary Vault:</strong> Personal journal entries designated private are protected from institutional visibility.
          </p>
        </div>
      </div>

      {/* Demonstration Reset Tool */}
      <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#0284C7]" />
            <span>Demonstration State Management</span>
          </h3>
          <p className="text-xs text-[#475569] mt-0.5">
            Restore sample courses, student portfolios, and audit events to original clean demo seeds.
          </p>
        </div>

        <button
          onClick={handleResetDemo}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300 transition-colors shrink-0"
        >
          Reset Demo Database
        </button>
      </div>
    </div>
  );
};
