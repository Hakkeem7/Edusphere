import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bell,
  LogOut,
  User as UserIcon,
  Mic,
  ChevronDown,
  Building,
  GraduationCap,
  Users,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { User, Student, AppNotification } from '../types/index.ts';
import { api } from '../services/api.ts';
import { ThemeToggle } from './ThemeToggle.tsx';

interface NavbarProps {
  user: User;
  student: Student | null;
  studentsList: Student[];
  onSelectStudent: (student: Student) => void;
  onOpenVoiceModal: () => void;
  onLogout: () => void;
  onQuickSwitchRole: (email: string) => void;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  student,
  studentsList,
  onSelectStudent,
  onOpenVoiceModal,
  onLogout,
  onQuickSwitchRole,
  onNavigate,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api.getNotifications().then((res) => {
      setNotifications(res || []);
      setUnreadCount(res.filter((n) => !n.read).length);
    }).catch(() => {});
  }, [user.id]);

  const handleMarkAsRead = async (notifId: string) => {
    await api.markNotificationRead(notifId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'student':
        return 'bg-sky-100 text-[#0284C7] border-sky-300';
      case 'teacher':
        return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'parent':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'admin':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-[#BAE6FD] shadow-2xs">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand & Institution Info */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] flex items-center justify-center text-white shadow-md shadow-[#0284C7]/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-[#0F172A]">EduSphere</span>
                <span className="text-xs px-1.5 py-0.5 rounded-md bg-[#0284C7] text-white font-semibold">AI</span>
              </div>
              <span className="text-[10px] text-[#475569] hidden sm:block">Student Intelligence &amp; Development</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-[#BAE6FD] text-xs text-[#475569]">
            <Building className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="truncate max-w-[200px]" title={student?.institutionName || 'Apex Horizon Academy'}>
              {student?.institutionName || 'Apex Horizon Academy'}
            </span>
          </div>
        </div>

        {/* Middle: Student Selector (for teachers and admins) */}
        {(user.role === 'teacher' || user.role === 'admin') && studentsList.length > 1 && (
          <div className="flex items-center gap-2 bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl px-3 py-1.5 text-xs">
            <GraduationCap className="w-4 h-4 text-[#0284C7]" />
            <span className="text-[#475569] font-medium hidden sm:inline">Active Student:</span>
            <select
              value={student?.id || ''}
              onChange={(e) => {
                const found = studentsList.find((s) => s.id === e.target.value);
                if (found) onSelectStudent(found);
              }}
              className="bg-transparent font-semibold text-[#0F172A] focus:outline-hidden cursor-pointer"
            >
              {studentsList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.studentIdNumber})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle (Light / High-Contrast Dark) */}
          <ThemeToggle />

          {/* Voice AI button */}
          <button
            onClick={onOpenVoiceModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#38BDF8] text-white font-medium text-xs shadow-xs hover:shadow-[#0284C7]/30 hover:scale-[1.02] active:scale-95 transition-all"
            title="Open Gemini 3.8 Voice Intelligence"
          >
            <Mic className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">Voice Assistant</span>
          </button>

          {/* Notifications bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl text-[#475569] hover:text-[#0284C7] hover:bg-[#F0F9FF] border border-transparent hover:border-[#BAE6FD] transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#BAE6FD] p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0F9FF]">
                  <span className="text-xs font-bold text-[#0F172A]">Notifications ({unreadCount} new)</span>
                  <span className="text-[11px] text-[#0284C7]">Authorized Alerts</span>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <div className="text-xs text-[#64748B] text-center py-4">No notifications</div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleMarkAsRead(n.id)}
                        className={`p-2.5 rounded-xl text-left cursor-pointer transition-colors ${
                          n.read ? 'bg-slate-50 text-slate-600' : 'bg-[#F0F9FF] border border-[#BAE6FD] text-[#0F172A]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-semibold">{n.title}</span>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" />}
                        </div>
                        <p className="text-[11px] text-[#475569]">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile / Quick Role Switch */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl hover:bg-[#F0F9FF] border border-transparent hover:border-[#BAE6FD] transition-all"
            >
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] font-bold text-xs">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                ) : (
                  user.fullName.charAt(0)
                )}
              </div>
              <div className="text-left hidden lg:block">
                <div className="text-xs font-semibold text-[#0F172A] leading-tight truncate max-w-[120px]">
                  {user.fullName}
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] font-bold uppercase px-1 rounded-sm border ${getRoleBadge(user.role)}`}>
                    {user.role}
                  </span>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#475569]" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#BAE6FD] p-3 z-50">
                <div className="pb-2.5 mb-2.5 border-b border-[#F0F9FF]">
                  <div className="font-semibold text-xs text-[#0F172A]">{user.fullName}</div>
                  <div className="text-[11px] text-[#475569] truncate">{user.email}</div>
                  <div className="mt-1.5 inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase border border-[#BAE6FD] bg-[#F0F9FF] text-[#0284C7]">
                    Role: {user.role}
                  </div>
                </div>

                {/* Quick Role Switcher for Test / Demo Evaluation */}
                <div className="mb-2">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block mb-1.5">
                    Demo Role Switcher
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        onQuickSwitchRole('alex.chen@edusphere.edu');
                        setShowUserMenu(false);
                      }}
                      className={`text-left px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        user.role === 'student'
                          ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#F0F9FF]'
                      }`}
                    >
                      Student (Alex)
                    </button>
                    <button
                      onClick={() => {
                        onQuickSwitchRole('sarah.jenkins@edusphere.edu');
                        setShowUserMenu(false);
                      }}
                      className={`text-left px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        user.role === 'teacher'
                          ? 'bg-purple-100 border-purple-500 text-purple-700'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#F0F9FF]'
                      }`}
                    >
                      Teacher (Sarah)
                    </button>
                    <button
                      onClick={() => {
                        onQuickSwitchRole('david.chen@edusphere.edu');
                        setShowUserMenu(false);
                      }}
                      className={`text-left px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        user.role === 'parent'
                          ? 'bg-amber-100 border-amber-500 text-amber-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#F0F9FF]'
                      }`}
                    >
                      Parent (David)
                    </button>
                    <button
                      onClick={() => {
                        onQuickSwitchRole('dr.morrison@edusphere.edu');
                        setShowUserMenu(false);
                      }}
                      className={`text-left px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        user.role === 'admin'
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#F0F9FF]'
                      }`}
                    >
                      Admin (Dr. M)
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F0F9FF] flex flex-col gap-1">
                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowUserMenu(false);
                    }}
                    className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#0F172A] hover:bg-[#F0F9FF] transition-colors"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#475569]" />
                    Settings &amp; Retention
                  </button>
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
