import React from 'react';
import {
  LayoutDashboard,
  UserCheck,
  GraduationCap,
  Award,
  BookOpen,
  Sparkles,
  Compass,
  ArrowLeftRight,
  FileSpreadsheet,
  ShieldAlert,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { UserRole } from '../types/index.ts';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  userRole: UserRole;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  userRole,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Intelligence Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Student Profile', icon: UserCheck },
    { id: 'academics', label: 'Academic Records', icon: GraduationCap },
    { id: 'skills', label: 'Skills & Portfolio', icon: Award },
    { id: 'reflections', label: 'Daily Reflections', icon: BookOpen },
    { id: 'recommendations', label: 'Recommendations', icon: Compass },
    { id: 'chat', label: 'AI Student Assistant', icon: Sparkles, badge: 'Gemini' },
    { id: 'import-export', label: 'Data Import / Export', icon: FileSpreadsheet },
    { id: 'transfers', label: 'Profile Transfers', icon: ArrowLeftRight },
  ];

  if (userRole === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin & Audit Logs', icon: ShieldAlert });
  }

  navItems.push({ id: 'settings', label: 'Settings & Retention', icon: Settings });

  const content = (
    <div className="flex flex-col h-full bg-[var(--sidebar)] text-slate-300 w-64 select-none border-r border-[var(--sidebar-border)] transition-colors duration-200">
      {/* Top Banner inside sidebar */}
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#0284C7] flex items-center justify-center text-white font-bold text-sm shadow-md shadow-[#0284C7]/30">
          ES
        </div>
        <div>
          <h2 className="text-sm font-bold text-white tracking-tight">EduSphere Workspace</h2>
          <span className="text-[11px] text-[#38BDF8] font-medium block">
            {userRole.toUpperCase()} CONSOLE
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase px-3 mb-2">
          Platform Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-[#0284C7] text-white shadow-md shadow-[#0284C7]/25 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-white' : 'text-[#38BDF8] group-hover:text-white'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge ? (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30">
                  {item.badge}
                </span>
              ) : (
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isActive ? 'text-white' : 'text-slate-500 opacity-0 group-hover:opacity-100'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Trust & Provenance Footer */}
      <div className="p-4 m-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-white font-medium mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Evidence-Based</span>
        </div>
        <p className="leading-relaxed text-[10px] text-slate-400">
          EduSphere AI distinguishes verified school facts from self-reported interests &amp; AI suggestions.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
