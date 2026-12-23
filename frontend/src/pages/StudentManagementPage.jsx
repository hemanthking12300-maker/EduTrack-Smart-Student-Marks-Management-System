import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, GraduationCap } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { studentService } from '../services/studentService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

const EMPTY_FORM = {
  studentName: '',
  registrationNumber: '',
  className: '',
  email: '',
  username: '',
  password: '',
};

export default function StudentManagementPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentService.getAll(search);
      setStudents(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load students'));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 200);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({
      studentName: student.studentName,
      registrationNumber: student.registrationNumber,
      className: student.className,
      email: student.email,
      username: student.username,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) {
        await studentService.update(editing.id, payload);
        toast.success('Student record updated');
      } else {
        await studentService.create(payload);
        toast.success('New student added');
      }
      setModalOpen(false);
      loadStudents();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save student'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.remove(deleteTarget.id);
      toast.success(`Deleted student ${deleteTarget.studentName}`);
      setDeleteTarget(null);
      loadStudents();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete student'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout title="Student Management">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students by name or registration number..."
              className="input-field pl-10"
            />
          </div>
          <button onClick={openCreate} className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>

        <div className="card-panel overflow-hidden">
          {loading ? (
            <LoadingSpinner label="Loading student directory..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5">Student Name</th>
                    <th className="px-4 py-3.5">Registration Number</th>
                    <th className="px-4 py-3.5">Class / Section</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Login Username</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-sky-50/40">
                      <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center shrink-0">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        {s.studentName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700">
                        {s.registrationNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{s.className}</td>
                      <td className="px-4 py-3 text-slate-600">{s.email}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.username}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(s)}
                          className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 mr-1"
                          title="Edit student"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(s)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No students found. Click &ldquo;Add Student&rdquo; to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student Details' : 'Add New Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Student Full Name</label>
            <input
              type="text"
              required
              value={form.studentName}
              onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              placeholder="e.g., Hemanth Kumar M"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text">Registration Number</label>
              <input
                type="text"
                required
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="e.g., 1SV23CS042"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Class / Semester</label>
              <input
                type="text"
                required
                value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })}
                placeholder="e.g., CSE - 4th Sem"
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@edutrack.edu"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text">Username</label>
              <input
                type="text"
                minLength={3}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Auto from Reg. No if blank"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{editing ? 'Reset Password (optional)' : 'Initial Password'}</label>
              <input
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editing ? 'Leave blank to keep' : 'Defaults to Reg. No'}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update Student' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Student Record"
        message={`Are you sure you want to delete ${deleteTarget?.studentName} (${deleteTarget?.registrationNumber})? All associated marks and login credentials will be permanently removed.`}
      />
    </AppLayout>
  );
}
