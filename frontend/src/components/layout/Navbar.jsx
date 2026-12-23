import React from 'react';
import { Menu, LogOut, UserCircle } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge } from '../common/StatusBadge';

export default function Navbar({ onMenuClick, pageTitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3.5 no-print">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 truncate">
              EduTrack – Smart Student Marks Management System
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-navy-800 truncate">
              {pageTitle || 'Academic Portal'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5 pr-2 border-r border-slate-200">
            <RoleBadge role={user?.role} />
            <span className="text-sm font-semibold text-slate-700 max-w-[160px] truncate">
              {user?.displayName || user?.username}
            </span>
          </div>
          <Link
            to="/profile"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-navy-700 transition-colors"
            title="Profile"
          >
            <UserCircle className="w-5 h-5" />
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
