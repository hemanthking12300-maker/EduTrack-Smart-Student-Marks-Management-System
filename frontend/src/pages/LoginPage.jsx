import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, User, ArrowLeft, Shield, Eye, EyeOff, Info } from 'lucide-react';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';
import FullPage3DBackground from '../components/common/FullPage3DBackground';
import Academic3DModel from '../components/common/Academic3DModel';
import Tilt3DCard from '../components/common/Tilt3DCard';

const ROLES = [
  { key: 'ADMIN', label: 'Admin' },
  { key: 'TEACHER', label: 'Teacher' },
  { key: 'STUDENT', label: 'Student' },
  { key: 'PARENT', label: 'Parent' },
];

const DEV_DEMO_ACCOUNTS = [
  { role: 'ADMIN', username: 'admin', password: 'Admin@123', note: 'Full system control' },
  { role: 'TEACHER', username: 'dr.ananya', password: 'Teacher@123', note: 'CS3451 & CS3491' },
  { role: 'STUDENT', username: 'hemanth', password: 'Student@123', note: '1SV23CS042' },
  { role: 'PARENT', username: 'parent.hemanth', password: 'Parent@123', note: 'Linked to Hemanth' },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = ROLES.some((r) => r.key === searchParams.get('role'))
    ? searchParams.get('role')
    : 'STUDENT';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Student self-registration fields
  const [regForm, setRegForm] = useState({
    fullName: '',
    registrationNumber: '',
    className: '',
    email: '',
    username: '',
    password: '',
  });

  const { login, register, collegeName } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Please enter both username and password');
      return;
    }
    setSubmitting(true);
    try {
      const loggedUser = await login({
        username: username.trim(),
        password,
        expectedRole: selectedRole,
      });
      toast.success(`Welcome back, ${loggedUser.displayName}!`);
      navigate(getDashboardPathForRole(loggedUser.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid credentials'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await register(regForm);
      toast.success('Student account created successfully!');
      navigate(getDashboardPathForRole(created.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (acc) => {
    setMode('login');
    setSelectedRole(acc.role);
    setUsername(acc.username);
    setPassword(acc.password);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-navy-900 flex flex-col justify-center py-10 px-4 sm:px-6">
      <FullPage3DBackground subtle />

      <div className="max-w-md w-full mx-auto space-y-5 relative z-10">
        <div className="text-center text-white space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200 hover:text-white mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
          <div className="mx-auto w-44">
            <Academic3DModel compact height={132} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            EduTrack – Smart Student Marks Management System
          </h1>
          <p className="text-xs text-sky-200 font-semibold tracking-wide">{collegeName}</p>
        </div>

        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.9)] border border-white/60 overflow-hidden">
          {/* Login / Register Toggle */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-3 text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-navy-800 border-b-2 border-navy-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Portal Login
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-3 text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-white text-navy-800 border-b-2 border-navy-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Student Sign Up
            </button>
          </div>

          <div className="p-6 sm:p-7">
            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="label-text">Select Login Portal</label>
                  <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
                    {ROLES.map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => setSelectedRole(r.key)}
                        className={`py-2 rounded-lg text-xs font-bold transition-all ${
                          selectedRole === r.key
                            ? 'bg-navy-700 text-white shadow-sm'
                            : 'text-slate-600 hover:text-navy-800'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-text">Username</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      className="input-field pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label-text">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="input-field pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <Shield className="w-4 h-4" />
                  {submitting ? 'Signing In...' : `Sign In as ${selectedRole}`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="label-text">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    placeholder="e.g., Hemanth Kumar M"
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Reg. Number</label>
                    <input
                      type="text"
                      required
                      value={regForm.registrationNumber}
                      onChange={(e) => setRegForm({ ...regForm, registrationNumber: e.target.value })}
                      placeholder="1SV23CS042"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Class / Sem</label>
                    <input
                      type="text"
                      required
                      value={regForm.className}
                      onChange={(e) => setRegForm({ ...regForm, className: e.target.value })}
                      placeholder="CSE - 4th Sem"
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="student@college.edu"
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Username</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                      placeholder="username"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="Min 6 chars"
                      className="input-field"
                    />
                  </div>
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
                  {submitting ? 'Creating Account...' : 'Create Student Account'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Local Dev Demo Accounts Helper */}
        <div className="bg-navy-900/70 border border-white/15 rounded-2xl p-4 text-xs text-slate-200">
          <div className="flex items-center gap-2 font-semibold text-sky-300 mb-2.5">
            <Info className="w-4 h-4" />
            <span>Sample Accounts (Local Development Demo)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEV_DEMO_ACCOUNTS.map((acc) => (
              <Tilt3DCard key={acc.username} intensity={10} className="rounded-xl">
                <button
                  type="button"
                  onClick={() => fillDemoAccount(acc)}
                  className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-sky-400/40 transition-colors"
                >
                  <div className="font-bold text-white">{acc.role}</div>
                  <div className="text-[11px] text-sky-200 truncate">
                    {acc.username} / {acc.password}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{acc.note}</div>
                </button>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
