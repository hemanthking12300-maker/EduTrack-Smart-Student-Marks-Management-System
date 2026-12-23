import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardEdit,
  Table2,
  FileCheck2,
  BarChart3,
  UserCircle,
  KeyRound,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MENU_BY_ROLE = {
  ADMIN: [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Student Management', to: '/admin/students', icon: GraduationCap },
    { label: 'Teacher Management', to: '/admin/teachers', icon: Users },
    { label: 'Subject Management', to: '/admin/subjects', icon: BookOpen },
    { label: 'Marks Entry', to: '/marks/entry', icon: ClipboardEdit },
    { label: 'Marks Management', to: '/marks/manage', icon: Table2 },
    { label: 'Student Results', to: '/results', icon: FileCheck2 },
    { label: 'Performance Reports', to: '/reports', icon: BarChart3 },
  ],
  TEACHER: [
    { label: 'Teacher Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Marks Entry', to: '/marks/entry', icon: ClipboardEdit },
    { label: 'Marks Management', to: '/marks/manage', icon: Table2 },
    { label: 'Student Results', to: '/results', icon: FileCheck2 },
    { label: 'Performance Reports', to: '/reports', icon: BarChart3 },
  ],
  STUDENT: [
    { label: 'Student Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Results & PDF', to: '/results', icon: FileCheck2 },
  ],
  PARENT: [
    { label: 'Parent Dashboard', to: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'Student Results & PDF', to: '/results', icon: FileCheck2 },
  ],
};

const ACCOUNT_MENU = [
  { label: 'User Profile', to: '/profile', icon: UserCircle },
  { label: 'Change Password', to: '/change-password', icon: KeyRound },
];

export default function Sidebar({ open, onClose }) {
  const { user, collegeName } = useAuth();
  const items = MENU_BY_ROLE[user?.role] || [];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-sky-500/20 text-white border border-sky-400/30 shadow-sm'
        : 'text-slate-300 hover:bg-white/10 hover:text-white border border-transparent'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden no-print"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-navy-800 via-navy-800 to-navy-900 text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 no-print ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-none">EduTrack</h1>
              <p className="text-[11px] text-sky-200/90 mt-1 font-medium">Smart Marks System</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-white/5 border-b border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-sky-300/80 font-semibold">Institution</p>
          <p className="text-xs text-slate-200 font-medium truncate mt-0.5" title={collegeName}>
            {collegeName}
          </p>
        </div>

        <nav className="flex-1 px-3.5 py-4 space-y-1 overflow-y-auto">
          <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Academic Portal
          </p>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={linkClass} onClick={onClose}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-5">
            <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Account
            </p>
            {ACCOUNT_MENU.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={linkClass} onClick={onClose}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 bg-navy-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 font-bold text-sm">
              {(user?.displayName || user?.username || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.displayName || user?.username}</p>
              <div className="flex items-center gap-1 text-[11px] text-sky-300">
                <ShieldCheck className="w-3 h-3" />
                <span>{user?.role}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
