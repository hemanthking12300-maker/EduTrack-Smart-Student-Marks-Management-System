import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCircle, Save, KeyRound } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { RoleBadge } from '../components/common/StatusBadge';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function UserProfilePage() {
  const { updateUserDisplay } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ displayName: '', email: '', department: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    userService
      .getMe()
      .then((data) => {
        setProfile(data);
        setForm({
          displayName: data.displayName || '',
          email: data.email || '',
          department: data.department || '',
        });
      })
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load profile')))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userService.updateMe(form);
      setProfile(updated);
      updateUserDisplay({
        displayName: updated.displayName || updated.username,
        email: updated.email,
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="User Profile">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading profile..." />
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="card-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-navy-700 text-white flex items-center justify-center">
                <UserCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-navy-800">{profile?.displayName || profile?.username}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <RoleBadge role={profile?.role} />
                  <span className="text-xs font-mono text-slate-500">@{profile?.username}</span>
                </div>
              </div>
            </div>
            <Link to="/change-password" className="btn-secondary shrink-0">
              <KeyRound className="w-4 h-4" />
              Change Password
            </Link>
          </div>

          <div className="card-panel p-6">
            <h4 className="font-bold text-navy-800 text-base border-b border-slate-200 pb-3 mb-4">
              Account Details
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              {profile?.role !== 'ADMIN' && (
                <div>
                  <label className="label-text">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.displayName}
                    onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                    className="input-field"
                  />
                </div>
              )}

              <div>
                <label className="label-text">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>

              {profile?.role === 'TEACHER' && (
                <div>
                  <label className="label-text">Department</label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="input-field"
                  />
                </div>
              )}

              {profile?.role === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Registration Number</span>
                    <strong className="font-mono text-navy-800">{profile.registrationNumber}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Class / Semester</span>
                    <strong className="text-navy-800">{profile.className}</strong>
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
