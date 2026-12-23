import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ShieldCheck,
  Calculator,
  FileSpreadsheet,
  FileText,
  ArrowRight,
  Users,
  BookOpenCheck,
  Lock,
  CheckCircle,
} from 'lucide-react';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';
import Tilt3DCard from '../components/common/Tilt3DCard';
import FullPage3DBackground from '../components/common/FullPage3DBackground';

export default function LandingPage() {
  const { isAuthenticated, user, collegeName } = useAuth();

  const roles = [
    {
      title: 'Admin Portal',
      badge: 'Full Control',
      role: 'ADMIN',
      desc: 'Manage students, faculty, subjects, teacher-subject assignments, user accounts, and configurable grade rules.',
      icon: ShieldCheck,
      color: 'from-sky-400 to-navy-600',
      shadow: 'shadow-sky-500/35',
      ring: 'hover:border-sky-400/50',
      badgeStyle: 'bg-sky-500/15 text-sky-200 border-sky-400/30',
    },
    {
      title: 'Teacher Portal',
      badge: 'Faculty',
      role: 'TEACHER',
      desc: 'Enter and update IT1 & IT2 marks for assigned subjects with instant conversion out of 40 and subject analytics.',
      icon: BookOpenCheck,
      color: 'from-cyan-400 to-sky-600',
      shadow: 'shadow-cyan-500/35',
      ring: 'hover:border-cyan-400/50',
      badgeStyle: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
    },
    {
      title: 'Student Portal',
      badge: 'Self-Service',
      role: 'STUDENT',
      desc: 'Securely inspect subject-wise internal test scores, converted marks, grades, pass/fail status, and download PDF reports.',
      icon: GraduationCap,
      color: 'from-emerald-400 to-teal-600',
      shadow: 'shadow-emerald-500/35',
      ring: 'hover:border-emerald-400/50',
      badgeStyle: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
    },
    {
      title: 'Parent Portal',
      badge: 'Read-Only',
      role: 'PARENT',
      desc: 'Dedicated read-only access to track your linked ward’s internal exam performance and download official result sheets.',
      icon: Users,
      color: 'from-amber-400 to-orange-600',
      shadow: 'shadow-amber-500/35',
      ring: 'hover:border-amber-400/50',
      badgeStyle: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Faculty Marks Entry',
      desc: 'Teachers enter Internal Test 1 & 2 scores (0–50) for assigned subjects with instant duplicate protection.',
    },
    {
      step: '02',
      title: 'Automated Evaluation',
      desc: 'Backend validates scores, converts total/100 into /40, checks 30/50 & 60/100 pass rules, and assigns grades.',
    },
    {
      step: '03',
      title: 'Instant Reports & PDF',
      desc: 'Students, parents, and admins view live dashboards and export official institution-branded PDF statements.',
    },
  ];

  const glassCardClass =
    'rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/15 shadow-[0_20px_45px_-15px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.22)]';

  return (
    <div className="min-h-screen relative bg-navy-900 text-white flex flex-col overflow-x-hidden">
      {/* Unified Full-Page 3D Interactive Scene */}
      <FullPage3DBackground />

      {/* Header */}
      <header className="bg-navy-900/75 backdrop-blur-xl border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white shadow-[0_8px_18px_-4px_rgba(14,165,233,0.55),inset_0_1px_0_rgba(255,255,255,0.4)] shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-white text-base sm:text-lg tracking-tight block truncate leading-tight">
                EduTrack
              </span>
              <span className="text-[11px] text-sky-200/90 font-semibold tracking-wide block truncate">
                {collegeName}
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#portals" className="hover:text-white transition-colors">
              Role Portals
            </a>
            <a href="#workflow" className="hover:text-white transition-colors">
              Workflow
            </a>
            <a href="#capabilities" className="hover:text-white transition-colors">
              Capabilities
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={getDashboardPathForRole(user.role)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 text-white font-semibold text-sm shadow-[0_4px_0_0_#0369a1,0_10px_20px_-6px_rgba(14,165,233,0.45)] hover:from-sky-300 hover:to-sky-500 active:translate-y-[2px] transition-all"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 text-white font-semibold text-sm shadow-[0_4px_0_0_#0369a1,0_10px_20px_-6px_rgba(14,165,233,0.45)] hover:from-sky-300 hover:to-sky-500 active:translate-y-[2px] transition-all"
              >
                Portal Login
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-navy-900/75 backdrop-blur-md border border-sky-400/35 shadow-[0_8px_20px_-6px_rgba(14,165,233,0.35),inset_0_1px_0_rgba(255,255,255,0.2)] text-sky-200 text-xs font-bold tracking-wider uppercase">
                <GraduationCap className="w-4 h-4 text-sky-400" />
                {collegeName}
              </div>

              <div className="space-y-1">
                <h1 className="text-5xl sm:text-6xl font-black italic tracking-tight leading-none">
                  <span className="text-white">Edu</span>
                  <span className="text-sky-400 drop-shadow-[0_0_24px_rgba(56,189,248,0.45)]">Track</span>
                </h1>
                <p className="text-2xl sm:text-3xl font-extrabold italic tracking-tight leading-tight pt-1">
                  <span className="text-white">Smart Student </span>
                  <span className="text-sky-400">Marks</span>
                  <br />
                  <span className="text-sky-400">Management </span>
                  <span className="text-white">System</span>
                </p>
              </div>

              <p className="text-slate-200/95 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Manage internal exams, calculate marks automatically, generate reports, and track student
                performance – securely for Admins, Faculty, Students, and Parents.
              </p>

              <div className="flex flex-wrap justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  to={isAuthenticated ? getDashboardPathForRole(user.role) : '/login'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-500 text-white font-bold text-sm border border-sky-300/50 shadow-[0_0_28px_-4px_rgba(56,189,248,0.65),0_4px_0_0_#0284c7] hover:from-sky-300 hover:to-cyan-400 active:translate-y-[2px] transition-all"
                >
                  {isAuthenticated ? 'Open Dashboard' : 'Sign In to EduTrack'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#portals"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900/65 hover:bg-white/10 text-white font-semibold text-sm border border-white/25 backdrop-blur-md active:translate-y-[2px] transition-all"
                >
                  View Role Portals
                </a>
              </div>

              {/* Trust Highlights */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-200">
                <div className="flex items-center justify-center lg:justify-start gap-1.5 py-2 px-2.5 rounded-xl bg-navy-900/70 border border-white/15 backdrop-blur-md">
                  <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>4 Role Portals</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 py-2 px-2.5 rounded-xl bg-navy-900/70 border border-white/15 backdrop-blur-md">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Auto /40 Score</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 py-2 px-2.5 rounded-xl bg-navy-900/70 border border-white/15 backdrop-blur-md">
                  <FileText className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>PDF Reports</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 py-2 px-2.5 rounded-xl bg-navy-900/70 border border-white/15 backdrop-blur-md">
                  <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Secure (JWT)</span>
                </div>
              </div>
            </div>

            {/* Right Hero Stage: Open viewport for the Full-Page 3D Pedestal & Campus */}
            <div className="hidden lg:block lg:col-span-6 min-h-[430px]" />
          </div>
        </div>
      </section>

      {/* Role Portals with 3D Interactive Glass Cards */}
      <section id="portals" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-11">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Access Portals</span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Role-Based Academic Dashboards
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300">
            Move your cursor over any portal card to interact and launch your dedicated workspace.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((item) => {
            const Icon = item.icon;
            return (
              <Tilt3DCard
                key={item.role}
                intensity={9}
                className={`${glassCardClass} p-6 flex flex-col justify-between transition-colors ${item.ring}`}
              >
                <div className="preserve-3d">
                  <div className="flex items-start justify-between gap-2 mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shadow-lg ${item.shadow} translate-z-20`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border translate-z-10 ${item.badgeStyle}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white translate-z-10">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
                <Link
                  to={`/login?role=${item.role}`}
                  className="mt-6 pt-4 border-t border-white/10 inline-flex items-center justify-between text-sm font-semibold text-sky-300 hover:text-white group transition-colors translate-z-10"
                >
                  <span>Login as {item.role.charAt(0) + item.role.slice(1).toLowerCase()}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Tilt3DCard>
            );
          })}
        </div>

        {/* 3-Step Academic Workflow */}
        <div id="workflow" className={`mt-16 ${glassCardClass} p-6 sm:p-8`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-300">How It Works</span>
              <h3 className="text-xl font-extrabold text-white mt-1">End-to-End Internal Assessment Flow</h3>
            </div>
            <span className="text-xs text-slate-300 font-medium">Validated end-to-end on Spring Boot & Supabase</span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {workflowSteps.map((w) => (
              <div key={w.step} className="relative flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow-[0_6px_14px_-4px_rgba(14,165,233,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] font-extrabold text-sm flex items-center justify-center shrink-0">
                  {w.step}
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{w.title}</h4>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Capabilities with 3D Tilt */}
        <div id="capabilities" className="mt-10 grid md:grid-cols-3 gap-5">
          <Tilt3DCard intensity={7} className={`${glassCardClass} p-5 flex items-start gap-4`}>
            <div className="p-3 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-md shadow-sky-500/30 shrink-0 translate-z-10">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Server-Validated Calculations</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Prevents manual tampering; all totals, 40-mark conversions, grades, and pass/fail checks are enforced on Spring Boot.
              </p>
            </div>
          </Tilt3DCard>
          <Tilt3DCard intensity={7} className={`${glassCardClass} p-5 flex items-start gap-4`}>
            <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-md shadow-indigo-500/30 shrink-0 translate-z-10">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Configurable Grade Rules</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Administrators can tailor grade thresholds out of 40 and institution branding to match university regulations.
              </p>
            </div>
          </Tilt3DCard>
          <Tilt3DCard intensity={7} className={`${glassCardClass} p-5 flex items-start gap-4`}>
            <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/30 shrink-0 translate-z-10">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Official PDF Result Sheets</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                One-click print and downloadable PDF statements containing subject-wise IT1, IT2, Total, Converted marks, and Grade.
              </p>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      <footer className="relative z-10 mt-auto border-t border-white/10 bg-navy-900/80 backdrop-blur-md py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">EduTrack – Smart Student Marks Management System</span>
          <span>{collegeName}</span>
        </div>
      </footer>
    </div>
  );
}
