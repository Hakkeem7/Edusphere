import React, { useState, useEffect } from 'react';
import { User, Student } from './types/index.ts';
import { api, getStoredToken, clearAuthSession } from './services/api.ts';
import { AtmosphereBackground } from './components/AtmosphereBackground.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { VoiceAssistantModal } from './components/VoiceAssistantModal.tsx';

// Pages
import { LandingPage } from './pages/LandingPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { StudentDashboard } from './pages/StudentDashboard.tsx';
import { TeacherDashboard } from './pages/TeacherDashboard.tsx';
import { ParentDashboard } from './pages/ParentDashboard.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { StudentProfilePage } from './pages/StudentProfilePage.tsx';
import { AcademicRecordsPage } from './pages/AcademicRecordsPage.tsx';
import { SkillsPortfolioPage } from './pages/SkillsPortfolioPage.tsx';
import { ReflectionsPage } from './pages/ReflectionsPage.tsx';
import { RecommendationsPage } from './pages/RecommendationsPage.tsx';
import { ChatPage } from './pages/ChatPage.tsx';
import { ImportExportPage } from './pages/ImportExportPage.tsx';
import { TransfersPage } from './pages/TransfersPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Restore authenticated session on mount
  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      api.getMe()
        .then((res) => {
          if (res?.user) {
            setCurrentUser(res.user);
            if (res.student) {
              setActiveStudent(res.student);
            }
            setCurrentPage('dashboard');
            loadStudentsForUser(res.user);
          }
        })
        .catch(() => {
          clearAuthSession();
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, []);

  const loadStudentsForUser = async (user: User) => {
    try {
      const list = await api.getStudents();
      setAllStudents(list || []);
      if (!activeStudent && list && list.length > 0) {
        setActiveStudent(list[0]);
      }
    } catch (err) {
      console.warn('Could not load student list:', err);
    }
  };

  const handleAuthSuccess = async () => {
    try {
      const me = await api.getMe();
      setCurrentUser(me.user);
      if (me.student) {
        setActiveStudent(me.student);
      }
      await loadStudentsForUser(me.user);
      setCurrentPage('dashboard');
    } catch (err) {
      console.error('Failed to load user context:', err);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setActiveStudent(null);
    setCurrentPage('landing');
  };

  const handleQuickSwitchRole = async (email: string) => {
    let password = 'student123';
    if (email.includes('teacher')) password = 'teacher123';
    if (email.includes('parent')) password = 'parent123';
    if (email.includes('admin') || email.includes('morrison')) password = 'admin123';

    try {
      await api.login(email, password);
      await handleAuthSuccess();
    } catch (err: any) {
      alert(`Quick switch failed: ${err?.message}`);
    }
  };

  if (initialLoading) {
    return (
      <AtmosphereBackground>
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-sm text-[#475569]">
            <div className="w-8 h-8 border-3 border-[#0284C7] border-t-transparent rounded-full animate-spin" />
            <span className="font-semibold text-xs tracking-wider uppercase text-[#0284C7]">
              Initializing EduSphere AI Platform...
            </span>
          </div>
        </div>
      </AtmosphereBackground>
    );
  }

  // 1. Public Landing Page
  if (currentPage === 'landing' && !currentUser) {
    return (
      <AtmosphereBackground>
        <LandingPage
          onSignIn={() => setCurrentPage('login')}
          onGetStarted={() => setCurrentPage('register')}
          onExploreDemo={(email) => handleQuickSwitchRole(email)}
        />
      </AtmosphereBackground>
    );
  }

  // 2. Auth Pages (Login / Register)
  if ((currentPage === 'login' || currentPage === 'register') && !currentUser) {
    return (
      <AtmosphereBackground>
        <AuthPage
          initialMode={currentPage === 'login' ? 'login' : 'register'}
          onSuccess={handleAuthSuccess}
          onBackToHome={() => setCurrentPage('landing')}
        />
      </AtmosphereBackground>
    );
  }

  // 3. Authenticated App Layout
  const renderDashboardByRole = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case 'teacher':
        return (
          <TeacherDashboard
            teacherName={currentUser.fullName}
            onSelectStudent={(stu) => setActiveStudent(stu)}
            onNavigate={(p) => setCurrentPage(p)}
          />
        );

      case 'parent':
        return activeStudent ? (
          <ParentDashboard
            parentName={currentUser.fullName}
            student={activeStudent}
            onNavigate={(p) => setCurrentPage(p)}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          />
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">No linked student account found.</div>
        );

      case 'admin':
        return <AdminDashboard />;

      case 'student':
      default:
        return activeStudent ? (
          <StudentDashboard
            student={activeStudent}
            onNavigate={(p) => setCurrentPage(p)}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          />
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">Student profile loading...</div>
        );
    }
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return renderDashboardByRole();

      case 'profile':
        return activeStudent ? (
          <StudentProfilePage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'academics':
        return activeStudent ? (
          <AcademicRecordsPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'skills':
        return activeStudent ? (
          <SkillsPortfolioPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'reflections':
        return activeStudent ? (
          <ReflectionsPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'recommendations':
        return activeStudent ? (
          <RecommendationsPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'chat':
        return activeStudent ? (
          <ChatPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onNavigate={(p) => setCurrentPage(p)}
          />
        ) : null;

      case 'import-export':
        return activeStudent ? (
          <ImportExportPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'transfers':
        return activeStudent ? (
          <TransfersPage
            student={activeStudent}
            currentUserRole={currentUser?.role || 'student'}
          />
        ) : null;

      case 'admin':
        return <AdminDashboard />;

      case 'settings':
        return currentUser ? (
          <SettingsPage
            currentUser={currentUser}
            onRefreshSession={handleAuthSuccess}
          />
        ) : null;

      default:
        return renderDashboardByRole();
    }
  };

  return (
    <AtmosphereBackground>
      <div className="min-h-screen flex flex-col">
        {currentUser && (
          <Navbar
            user={currentUser}
            student={activeStudent}
            studentsList={allStudents}
            onSelectStudent={(stu) => setActiveStudent(stu)}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onLogout={handleLogout}
            onQuickSwitchRole={(email) => handleQuickSwitchRole(email)}
            onNavigate={(p) => setCurrentPage(p)}
          />
        )}

        <div className="flex-1 flex">
          {currentUser && (
            <Sidebar
              currentPage={currentPage}
              onNavigate={(p) => setCurrentPage(p)}
              userRole={currentUser.role}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          )}

          <main className="flex-1 overflow-y-auto">
            {renderActivePage()}
          </main>
        </div>

        {/* Global Voice Assistant Modal */}
        <VoiceAssistantModal
          isOpen={isVoiceModalOpen}
          onClose={() => setIsVoiceModalOpen(false)}
          student={activeStudent}
        />
      </div>
    </AtmosphereBackground>
  );
}
