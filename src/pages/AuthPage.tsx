import React, { useState } from 'react';
import { Sparkles, Lock, Mail, User, ShieldCheck, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { api } from '../services/api.ts';
import { UserRole } from '../types/index.ts';

interface AuthPageProps {
  onSuccess: () => void;
  initialMode?: 'login' | 'register';
  defaultEmail?: string;
  onBackToHome: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onSuccess,
  initialMode = 'login',
  defaultEmail = '',
  onBackToHome,
}) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState(defaultEmail || 'alex.chen@edusphere.edu');
  const [password, setPassword] = useState('student123');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        await api.login(email, password);
      } else {
        await api.register({
          email,
          password,
          fullName,
          role,
          studentIdNumber,
        });
      }
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string, demoRole: UserRole) => {
    setIsLogin(true);
    setEmail(demoEmail);
    setPassword(demoPass);
    setRole(demoRole);
    setError(null);
  };

  const handleResetData = async () => {
    try {
      await api.resetSeedData();
      setResetMessage('Database successfully restored to clean demonstration seed data.');
      setTimeout(() => setResetMessage(null), 4000);
    } catch (err: any) {
      setError('Failed to reset demo database.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#38BDF8]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 text-xs text-[#0284C7] hover:text-[#0369A1] font-semibold mb-6 transition-colors"
        >
          ← Back to EduSphere Home
        </button>

        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] flex items-center justify-center text-white mx-auto shadow-lg shadow-[#0284C7]/25">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-3xl font-extrabold text-[#0F172A] tracking-tight">
          {isLogin ? 'Sign in to EduSphere' : 'Create an Account'}
        </h2>
        <p className="mt-1 text-xs text-[#475569]">
          Evidence-grounded student intelligence &amp; development platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-[#BAE6FD]">
          {/* Quick Demo Credentials Pill Bar */}
          <div className="mb-6 p-3 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <span className="text-[10px] uppercase font-bold text-[#0284C7] tracking-wider block mb-2 text-center">
              One-Click Role Demonstration Accounts
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleQuickFill('alex.chen@edusphere.edu', 'student123', 'student')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                  email === 'alex.chen@edusphere.edu'
                    ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7] font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                👨‍🎓 Student (Alex)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('sarah.jenkins@edusphere.edu', 'teacher123', 'teacher')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                  email === 'sarah.jenkins@edusphere.edu'
                    ? 'bg-purple-100 border-purple-500 text-purple-700 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                👩‍🏫 Teacher (Sarah)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('david.chen@edusphere.edu', 'parent123', 'parent')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                  email === 'david.chen@edusphere.edu'
                    ? 'bg-amber-100 border-amber-500 text-amber-800 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                👨‍👩‍👧 Parent (David)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('dr.morrison@edusphere.edu', 'admin123', 'admin')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                  email === 'dr.morrison@edusphere.edu'
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-800 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                🏛️ Admin (Dr. M)
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {resetMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
              {resetMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jordan Miller"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Select Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher / Faculty</option>
                    <option value="parent">Parent / Guardian</option>
                    <option value="admin">Institution Administrator</option>
                  </select>
                </div>

                {role === 'student' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Student ID Number
                    </label>
                    <input
                      type="text"
                      value={studentIdNumber}
                      onChange={(e) => setStudentIdNumber(e.target.value)}
                      placeholder="e.g. STU-2024-912"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@edusphere.edu"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold shadow-md shadow-[#0284C7]/20 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-xs text-[#475569] border-t border-[#F0F9FF] pt-4">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-[#0284C7] hover:underline font-semibold"
            >
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>

            <button
              type="button"
              onClick={handleResetData}
              title="Reset sample accounts and records to original pristine state"
              className="flex items-center gap-1 text-slate-500 hover:text-[#0284C7] transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Demo DB</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
