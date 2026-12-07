import React from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  BookOpen,
  GraduationCap,
  Users,
  Compass,
  ArrowLeftRight,
  Database,
  Lock,
  CheckCircle2,
  FileSpreadsheet,
  Activity,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';
import { ThemeToggle } from '../components/ThemeToggle.tsx';

interface LandingPageProps {
  onSignIn: () => void;
  onGetStarted: () => void;
  onExploreDemo: (roleEmail: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSignIn,
  onGetStarted,
  onExploreDemo,
}) => {
  return (
    <div className="min-h-screen bg-[#F0F9FF] text-[#0F172A] selection:bg-[#38BDF8]/30 selection:text-[#0284C7]">
      {/* 1. Public Navigation Bar */}
      <nav className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-[#BAE6FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] flex items-center justify-center text-white shadow-lg shadow-[#0284C7]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-[#0F172A]">EduSphere</span>
              <span className="ml-1 text-xs px-2 py-0.5 rounded-md bg-[#0284C7] text-white font-bold">AI</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#475569]">
            <a href="#features" className="hover:text-[#0284C7] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#0284C7] transition-colors">How It Works</a>
            <a href="#for-students" className="hover:text-[#0284C7] transition-colors">For Students</a>
            <a href="#for-educators" className="hover:text-[#0284C7] transition-colors">For Educators</a>
            <a href="#trust" className="hover:text-[#0284C7] transition-colors">Trust &amp; Privacy</a>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={onSignIn}
              className="text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] px-4 py-2 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] px-5 py-2.5 rounded-xl shadow-md shadow-[#0284C7]/25 hover:shadow-lg transition-all"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden">
        {/* Sky glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[#38BDF8]/20 via-[#E0F2FE]/40 to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[#0284C7] text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EduSphere AI Platform v1.2</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#0F172A] tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Every Student Has a Story. <br />
            <span className="bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] bg-clip-text text-transparent">
              Every Potential Deserves to Be Discovered.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-[#475569] max-w-2xl mx-auto font-normal leading-relaxed">
            EduSphere AI brings academic progress, interests, demonstrated skills, and learning goals together in one intelligent, evidence-grounded student development platform.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-base shadow-xl shadow-[#0284C7]/30 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>Explore Your Potential</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#how-it-works"
              className="px-7 py-3.5 rounded-2xl bg-white hover:bg-[#F0F9FF] text-[#0F172A] border border-[#BAE6FD] font-semibold text-base shadow-xs hover:border-[#0284C7] transition-all"
            >
              Discover How It Works
            </a>
          </div>

          {/* Quick Demo One-Click Access Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[#64748B] font-medium mr-1">Quick Demo Exploration:</span>
            <button
              onClick={() => onExploreDemo('alex.chen@edusphere.edu')}
              className="px-3 py-1.5 bg-white hover:bg-[#E0F2FE] border border-[#BAE6FD] rounded-lg text-[#0284C7] font-semibold transition-colors"
            >
              👨‍🎓 Student Demo (Alex)
            </button>
            <button
              onClick={() => onExploreDemo('sarah.jenkins@edusphere.edu')}
              className="px-3 py-1.5 bg-white hover:bg-purple-50 border border-purple-200 rounded-lg text-purple-700 font-semibold transition-colors"
            >
              👩‍🏫 Teacher Demo (Sarah)
            </button>
            <button
              onClick={() => onExploreDemo('david.chen@edusphere.edu')}
              className="px-3 py-1.5 bg-white hover:bg-amber-50 border border-amber-200 rounded-lg text-amber-800 font-semibold transition-colors"
            >
              👨‍👩‍👧 Parent Demo (David)
            </button>
            <button
              onClick={() => onExploreDemo('dr.morrison@edusphere.edu')}
              className="px-3 py-1.5 bg-white hover:bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 font-semibold transition-colors"
            >
              🏛️ Admin Demo (Dr. M)
            </button>
          </div>

          {/* Interactive Hero Preview Dashboard Card */}
          <div className="mt-14 max-w-5xl mx-auto bg-white/95 backdrop-blur-md rounded-3xl border border-[#BAE6FD] shadow-2xl overflow-hidden p-6 sm:p-8 text-left transition-all hover:shadow-[#0284C7]/15">
            <div className="flex flex-wrap items-center justify-between pb-6 border-b border-[#E0F2FE] gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center font-bold text-lg">
                  AC
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-[#0F172A]">Alex Chen</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300">
                      Enrolled • Grade 11
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">Apex Horizon Academy of Science &amp; Tech • ID: STU-2024-089</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <VerifiedBadge source="VERIFIED FACT" size="sm" />
                <span className="text-xs bg-[#F0F9FF] border border-[#BAE6FD] px-3 py-1 rounded-full text-[#0284C7] font-semibold">
                  GPA: 3.84 / 4.0
                </span>
              </div>
            </div>

            {/* Dashboard metrics row preview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-xs text-[#475569] font-medium block">Verified Average</span>
                <span className="text-2xl font-extrabold text-[#0284C7] mt-1 block">93.1%</span>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Authoritative Transcript
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-xs text-[#475569] font-medium block">Portfolio Skills</span>
                <span className="text-2xl font-extrabold text-[#0F172A] mt-1 block">4 Verified</span>
                <span className="text-[11px] text-[#0284C7] font-medium">Teacher Certified</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-xs text-[#475569] font-medium block">Active Goals</span>
                <span className="text-2xl font-extrabold text-[#0F172A] mt-1 block">3 Tracked</span>
                <span className="text-[11px] text-amber-700 font-medium">65% Target Progress</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <span className="text-xs text-[#475569] font-medium block">Next Opportunity</span>
                <span className="text-sm font-bold text-[#0F172A] mt-1 block truncate">HPC Algorithms</span>
                <span className="text-[11px] text-[#0284C7] font-semibold">Relevance: 92%</span>
              </div>
            </div>

            {/* AI Observation banner */}
            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-[#E0F2FE] to-white border border-[#BAE6FD] flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#0284C7] text-white shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-[#0F172A]">AI Student Intelligence Synthesis</span>
                  <VerifiedBadge source="AI-GENERATED" size="sm" />
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  "Demonstrates superior mastery of recursive algorithms (96% AP CS A) and rotational dynamics. Stated interest in robotics aligns with peer tutoring leadership. Recommended next step: State University Parallel Algorithms workshop."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Problem Section */}
      <section className="py-20 bg-white border-y border-[#BAE6FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0284C7] mb-2">The Fragmentation Crisis</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Why Traditional Student Records Fall Short
            </h3>
            <p className="mt-4 text-base text-[#475569]">
              Every year, students transfer schools or graduate without carrying an authentic record of what they truly know, love, and have accomplished.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Fragmented Information</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Academic grades sit in one portal, robotics certificates in another, volunteer hours in paper binders, and personal learning goals are lost between grades.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Generic Learning Advice</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Standard LMS recommendations rely on simple test percentages rather than connecting declared interests, demonstrated competencies, and active student reflections.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6">
                <ArrowLeftRight className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Friction-Heavy School Transfers</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                When a student transfers between schools or districts, teachers start from scratch, taking months to discover strengths that were already documented.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Solution Section */}
      <section className="py-20 bg-[#F0F9FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] block mb-2">The Solution</span>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
                An Evidence-Grounded Student Intelligence Architecture
              </h3>
              <p className="mt-4 text-base text-[#475569] leading-relaxed">
                EduSphere AI reconciles official school assessments with student-declared passions and teacher observations. It doesn't guess or make absolute career predictions — it grounds all insights directly in authenticated records.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-sm text-[#0F172A]">Strict Provenance Classification</h5>
                    <p className="text-xs text-[#475569]">Every record is visibly tagged: Verified Fact, Student-Reported, Teacher-Observed, or AI Hypothesis.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-1 rounded-full bg-sky-100 text-[#0284C7] mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-sm text-[#0F172A]">Deterministic Math &amp; Formulas</h5>
                    <p className="text-xs text-[#475569]">GPAs, percentage trends, and recommendation relevance scores use transparent, explainable formulas.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-1 rounded-full bg-purple-100 text-purple-700 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-sm text-[#0F172A]">Portable School Transfer Protocol</h5>
                    <p className="text-xs text-[#475569]">Students carry their verified portfolio seamlessly when changing institutions, with full owner consent.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#BAE6FD] shadow-xl space-y-4">
              <h4 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#0284C7]" />
                <span>Information Provenance Matrix</span>
              </h4>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <div className="flex items-center justify-between mb-1">
                    <VerifiedBadge source="VERIFIED FACT" size="sm" />
                    <span className="text-[11px] font-semibold text-emerald-800">Authoritative Weight: 100%</span>
                  </div>
                  <p className="text-xs text-emerald-900">Official transcripts, AP test scores, and state competition awards verified by faculty.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200">
                  <div className="flex items-center justify-between mb-1">
                    <VerifiedBadge source="STUDENT-REPORTED" size="sm" />
                    <span className="text-[11px] font-semibold text-sky-800">Self-Declared Passion</span>
                  </div>
                  <p className="text-xs text-sky-900">Interests in embedded robotics, daily reflections, and self-paced projects.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200">
                  <div className="flex items-center justify-between mb-1">
                    <VerifiedBadge source="TEACHER-OBSERVED" size="sm" />
                    <span className="text-[11px] font-semibold text-indigo-800">Faculty Observation</span>
                  </div>
                  <p className="text-xs text-indigo-900">Peer tutoring leadership notes and lab practicum precision logs recorded by teachers.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <div className="flex items-center justify-between mb-1">
                    <VerifiedBadge source="AI-GENERATED" size="sm" />
                    <span className="text-[11px] font-semibold text-amber-800">Tentative Suggestion</span>
                  </div>
                  <p className="text-xs text-amber-900">Explainable learning opportunity matches and curriculum connection hypotheses.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Feature Section */}
      <section id="features" className="py-20 bg-white border-t border-[#BAE6FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0284C7] mb-2">Connected Modules</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              A Complete Ecosystem for Student Growth
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">AI Student Assistant</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Powered by Gemini 3.8 with strict backend tool authorization. Answers queries about strongest subjects, progress summaries, and learning goals.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <Activity className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Student Intelligence Dashboard</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Visualizes performance trajectories, subject breakdowns, and milestone completion using real database records and Chart.js.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Personalized Recommendations</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Weighted explainable scoring based on goals, interests, demonstrated skills, and coursework, complete with student and teacher feedback.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Portable Student Portfolio</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Showcases verified achievements, hackathons, robotics builds, and certifications alongside self-reported exploratory skills.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Teacher Analytics &amp; Verifications</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Allows educators to assess assignments, verify uploaded portfolio evidence, and submit contextual observations with full audit trails.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0F172A] mb-2">Parent Progress View</h4>
              <p className="text-sm text-[#475569] leading-relaxed">
                Gives parents access to authorized milestones, verified achievements, and home learning activities while respecting student diary privacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. How It Works */}
      <section id="how-it-works" className="py-20 bg-[#F0F9FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0284C7] mb-2">Step-by-Step Flow</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              How EduSphere AI Operates
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Import Authorized Records',
                desc: 'Upload CSV or sync school registrar data with schema validation and duplicate checks.',
              },
              {
                step: '02',
                title: 'Build Structured Profile',
                desc: 'Consolidate transcripts, extracurriculars, self-reported interests, and teacher notes.',
              },
              {
                step: '03',
                title: 'Analyze Trajectories',
                desc: 'Calculate deterministic subject averages, GPA trends, and documented competencies.',
              },
              {
                step: '04',
                title: 'Ask the Grounded Assistant',
                desc: 'Students and faculty query progress via conversational or voice interface.',
              },
              {
                step: '05',
                title: 'Explore Tailored Activities',
                desc: 'Engage with workshops, competitions, and exercises scored for developmental fit.',
              },
              {
                step: '06',
                title: 'Export Portable Records',
                desc: 'Download CSV, portable JSON, or generate PDF development reports for transfer.',
              },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-white border border-[#BAE6FD] relative shadow-2xs">
                <span className="text-3xl font-extrabold text-[#38BDF8] block mb-2">{item.step}</span>
                <h4 className="font-bold text-base text-[#0F172A] mb-1">{item.title}</h4>
                <p className="text-xs text-[#475569] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Trust and Privacy Section */}
      <section id="trust" className="py-20 bg-white border-t border-[#BAE6FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0C1B33] text-white">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#38BDF8] block mb-2">
                Ethical Architecture &amp; Responsible AI
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Privacy by Design for Educational Institutions
              </h3>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                EduSphere AI handles student information with strict data minimization principles. We do not engage in psychological inference, covert surveillance, or automated career sentencing.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <h5 className="font-semibold text-xs text-[#38BDF8] flex items-center gap-1.5 mb-1">
                    <Lock className="w-3.5 h-3.5" /> Private Reflection Vault
                  </h5>
                  <p className="text-[11px] text-slate-300">
                    Daily student reflections marked private remain strictly inaccessible to parents and teachers.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <h5 className="font-semibold text-xs text-[#38BDF8] flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> No Black-Box Determinations
                  </h5>
                  <p className="text-[11px] text-slate-300">
                    AI hypotheses are explicitly tagged with uncertainty. Final educational decisions remain with human educators.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="py-20 bg-[#E0F2FE]">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            Give Every Student a Better Starting Point.
          </h2>
          <p className="mt-4 text-base text-[#475569] max-w-xl mx-auto">
            Experience the future of student intelligence with authorized records, explainable recommendations, and evidence-grounded AI assistance.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="px-8 py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-base shadow-lg shadow-[#0284C7]/25 hover:scale-[1.02] transition-all"
            >
              Get Started with EduSphere
            </button>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-white border-t border-[#BAE6FD] py-12 text-xs text-[#475569]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0284C7]" />
            <span className="font-bold text-[#0F172A]">EduSphere AI</span>
            <span>— Final Year Academic Project in Educational Technology</span>
          </div>
          <div className="flex gap-6 text-[#64748B]">
            <a href="#features" className="hover:text-[#0284C7]">Features</a>
            <a href="#how-it-works" className="hover:text-[#0284C7]">Workflow</a>
            <a href="#trust" className="hover:text-[#0284C7]">Privacy Architecture</a>
            <span>v1.2 Academic Edition</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
