import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { subjectService } from '../services/subjectService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function SubjectManagementPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ subjectCode: '', subjectName: '' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const toast = useToast();

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    try {
      setSubjects(await subjectService.getAll(false));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load subjects'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const openCreate = () => {
    setEditing(null);
    setForm({ subjectCode: '', subjectName: '' });
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditing(sub);
    setForm({ subjectCode: sub.subjectCode, subjectName: sub.subjectName });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await subjectService.update(editing.id, form);
        toast.success('Subject updated');
      } else {
        await subjectService.create(form);
        toast.success('Subject created');
      }
      setModalOpen(false);
      loadSubjects();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save subject'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await subjectService.remove(deleteTarget.id);
      toast.success('Subject deleted');
      setDeleteTarget(null);
      loadSubjects();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete subject'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Subject Management">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Maintain master subject codes and names. Assign subjects to faculty from Teacher Management.
          </p>
          <button onClick={openCreate} className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            Add Subject
          </button>
        </div>

        <div className="card-panel overflow-hidden">
          {loading ? (
            <LoadingSpinner label="Loading subjects..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5">Subject Code</th>
                    <th className="px-4 py-3.5">Subject Name</th>
                    <th className="px-4 py-3.5">Assigned Faculty</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {subjects.map((s) => (
                    <tr key={s.id} className="hover:bg-sky-50/40">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700">
                        <span className="inline-flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-sky-600" />
                          {s.subjectCode}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{s.subjectName}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {s.assignedTeacherName || (
                          <span className="text-xs text-amber-600 font-medium">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(s)}
                          className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 mr-1"
                          title="Edit subject"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(s)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {subjects.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                        No subjects found. Click &ldquo;Add Subject&rdquo; to create one.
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
        title={editing ? 'Edit Subject' : 'Add New Subject'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Subject Code</label>
            <input
              type="text"
              required
              value={form.subjectCode}
              onChange={(e) => setForm({ ...form, subjectCode: e.target.value })}
              placeholder="e.g., CS3451"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Subject Name</label>
            <input
              type="text"
              required
              value={form.subjectName}
              onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
              placeholder="e.g., Data Structures and Algorithms"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update Subject' : 'Create Subject'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Subject"
        message={`Delete ${deleteTarget?.subjectCode} – ${deleteTarget?.subjectName}? Any marks entered for this subject will also be removed.`}
      />
    </AppLayout>
  );
}
