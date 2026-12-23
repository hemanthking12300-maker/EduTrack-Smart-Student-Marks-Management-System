import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, BookPlus, UserCheck, UserX, Shield } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { RoleBadge } from '../components/common/StatusBadge';
import { teacherService } from '../services/teacherService';
import { subjectService } from '../services/subjectService';
import { studentService } from '../services/studentService';
import { userService } from '../services/userService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function TeacherManagementPage() {
  const [tab, setTab] = useState('teachers'); // 'teachers' | 'parents' | 'users'
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  // Teacher modal
  const [teacherModal, setTeacherModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [teacherForm, setTeacherForm] = useState({
    teacherName: '',
    email: '',
    department: '',
    username: '',
    password: '',
    subjectIds: [],
  });

  // Assign subjects modal
  const [assignModal, setAssignModal] = useState(null);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);

  // Parent modal
  const [parentModal, setParentModal] = useState(false);
  const [parentForm, setParentForm] = useState({
    parentName: '',
    studentId: '',
    email: '',
    username: '',
    password: '',
  });

  // Admin account modal
  const [adminModal, setAdminModal] = useState(false);
  const [adminForm, setAdminForm] = useState({ username: '', email: '', password: '' });

  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tData, sData, pData, stData, uData] = await Promise.all([
        teacherService.getAll(),
        subjectService.getAll(false),
        userService.getAllParents(),
        studentService.getAll(),
        userService.getAllUsers(),
      ]);
      setTeachers(tData);
      setSubjects(sData);
      setParents(pData);
      setStudents(stData);
      setUsers(uData);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load staff & user accounts'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateTeacher = () => {
    setEditingTeacher(null);
    setTeacherForm({ teacherName: '', email: '', department: '', username: '', password: '', subjectIds: [] });
    setTeacherModal(true);
  };

  const openEditTeacher = (t) => {
    setEditingTeacher(t);
    setTeacherForm({
      teacherName: t.teacherName,
      email: t.email,
      department: t.department || '',
      username: t.username,
      password: '',
      subjectIds: (t.assignedSubjects || []).map((s) => s.id),
    });
    setTeacherModal(true);
  };

  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...teacherForm };
      if (!payload.password) delete payload.password;
      if (editingTeacher) {
        await teacherService.update(editingTeacher.id, payload);
        toast.success('Teacher updated');
      } else {
        await teacherService.create(payload);
        toast.success('Teacher added');
      }
      setTeacherModal(false);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save teacher'));
    } finally {
      setSaving(false);
    }
  };

  const openAssignSubjects = (t) => {
    setAssignModal(t);
    setSelectedSubjectIds((t.assignedSubjects || []).map((s) => s.id));
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await teacherService.assignSubjects(assignModal.id, selectedSubjectIds);
      toast.success(`Updated subject assignments for ${assignModal.teacherName}`);
      setAssignModal(null);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign subjects'));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateParent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...parentForm, studentId: Number(parentForm.studentId) };
      if (!payload.password) delete payload.password;
      await userService.createParent(payload);
      toast.success('Parent read-only account created');
      setParentModal(false);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create parent account'));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.createAdmin({ ...adminForm, role: 'ADMIN' });
      toast.success('Admin account created');
      setAdminModal(false);
      setAdminForm({ username: '', email: '', password: '' });
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create admin user'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleUserStatus = async (u) => {
    try {
      await userService.updateStatus(u.id, !u.active);
      toast.success(`${u.username} ${u.active ? 'deactivated' : 'activated'}`);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update user status'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      if (deleteConfirm.type === 'teacher') {
        await teacherService.remove(deleteConfirm.item.id);
      } else if (deleteConfirm.type === 'parent') {
        await userService.deleteParent(deleteConfirm.item.id);
      } else if (deleteConfirm.type === 'user') {
        await userService.deleteUser(deleteConfirm.item.id);
      }
      toast.success('Record deleted successfully');
      setDeleteConfirm(null);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    } finally {
      setSaving(false);
    }
  };

  const toggleSubjectCheckbox = (id) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <AppLayout title="Teacher & User Accounts Management">
      <div className="space-y-5">
        {/* Tabs + Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs">
            {[
              { id: 'teachers', label: `Teachers (${teachers.length})` },
              { id: 'parents', label: `Parents (${parents.length})` },
              { id: 'users', label: `All User Accounts (${users.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  tab === t.id ? 'bg-navy-700 text-white shadow-xs' : 'text-slate-600 hover:text-navy-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'teachers' && (
            <button onClick={openCreateTeacher} className="btn-primary">
              <Plus className="w-4 h-4" />
              Add Teacher
            </button>
          )}
          {tab === 'parents' && (
            <button
              onClick={() => {
                setParentForm({ parentName: '', studentId: students[0]?.id || '', email: '', username: '', password: '' });
                setParentModal(true);
              }}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              Link Parent Account
            </button>
          )}
          {tab === 'users' && (
            <button onClick={() => setAdminModal(true)} className="btn-primary">
              <Shield className="w-4 h-4" />
              Add Admin Account
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading accounts..." />
        ) : (
          <div className="card-panel overflow-hidden">
            {tab === 'teachers' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5">Teacher Name</th>
                      <th className="px-4 py-3.5">Department</th>
                      <th className="px-4 py-3.5">Email & Username</th>
                      <th className="px-4 py-3.5">Assigned Subjects</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {teachers.map((t) => (
                      <tr key={t.id} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3 font-semibold text-slate-900">{t.teacherName}</td>
                        <td className="px-4 py-3 text-slate-600">{t.department || '-'}</td>
                        <td className="px-4 py-3">
                          <div className="text-slate-700">{t.email}</div>
                          <div className="font-mono text-xs text-slate-500">@{t.username}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(t.assignedSubjects || []).map((s) => (
                              <span
                                key={s.id}
                                className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold"
                              >
                                {s.subjectCode}
                              </span>
                            ))}
                            {(!t.assignedSubjects || t.assignedSubjects.length === 0) && (
                              <span className="text-xs text-slate-400">No subjects assigned</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => openAssignSubjects(t)}
                            className="p-1.5 rounded-lg text-navy-700 hover:bg-navy-50 mr-1"
                            title="Assign subjects"
                          >
                            <BookPlus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditTeacher(t)}
                            className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 mr-1"
                            title="Edit teacher"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm({ type: 'teacher', item: t })}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Delete teacher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'parents' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5">Parent Name</th>
                      <th className="px-4 py-3.5">Username</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Linked Student</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {parents.map((p) => (
                      <tr key={p.id} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3 font-semibold text-slate-900">{p.parentName}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.username}</td>
                        <td className="px-4 py-3 text-slate-600">{p.email}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-navy-800">{p.studentName}</span>{' '}
                          <span className="font-mono text-xs text-slate-500">({p.registrationNumber})</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setDeleteConfirm({ type: 'parent', item: p })}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Delete parent account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'users' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5">Username</th>
                      <th className="px-4 py-3.5">Display Name</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Role</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-800">{u.username}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{u.displayName || '-'}</td>
                        <td className="px-4 py-3 text-slate-600">{u.email}</td>
                        <td className="px-4 py-3">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {u.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleToggleUserStatus(u)}
                            className={`p-1.5 rounded-lg mr-1 ${
                              u.active ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={u.active ? 'Disable account' : 'Enable account'}
                          >
                            {u.active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </button>
                          {u.role === 'ADMIN' && (
                            <button
                              onClick={() => setDeleteConfirm({ type: 'user', item: u })}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              title="Delete admin"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Teacher Modal */}
      <Modal
        isOpen={teacherModal}
        onClose={() => setTeacherModal(false)}
        title={editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
      >
        <form onSubmit={handleSaveTeacher} className="space-y-4">
          <div>
            <label className="label-text">Teacher Full Name</label>
            <input
              type="text"
              required
              value={teacherForm.teacherName}
              onChange={(e) => setTeacherForm({ ...teacherForm, teacherName: e.target.value })}
              placeholder="e.g., Dr. Ananya Rao"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                required
                value={teacherForm.email}
                onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Department</label>
              <input
                type="text"
                value={teacherForm.department}
                onChange={(e) => setTeacherForm({ ...teacherForm, department: e.target.value })}
                placeholder="Computer Science"
                className="input-field"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text">Username</label>
              <input
                type="text"
                minLength={3}
                value={teacherForm.username}
                onChange={(e) => setTeacherForm({ ...teacherForm, username: e.target.value })}
                placeholder="Auto from email if blank"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{editingTeacher ? 'New Password (optional)' : 'Initial Password'}</label>
              <input
                type="password"
                minLength={6}
                value={teacherForm.password}
                onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })}
                placeholder={editingTeacher ? 'Leave blank to keep' : 'Default: Teacher@123'}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setTeacherModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingTeacher ? 'Update Teacher' : 'Add Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Subjects Modal */}
      <Modal
        isOpen={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title={`Assign Subjects – ${assignModal?.teacherName || ''}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">Select the subjects this teacher is authorized to teach and grade:</p>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {subjects.map((sub) => (
              <label
                key={sub.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedSubjectIds.includes(sub.id)}
                  onChange={() => toggleSubjectCheckbox(sub.id)}
                  className="w-4 h-4 text-navy-700 rounded border-slate-300"
                />
                <div className="text-sm">
                  <span className="font-mono font-bold text-navy-700 mr-2">{sub.subjectCode}</span>
                  <span className="text-slate-700">{sub.subjectName}</span>
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setAssignModal(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Assignments'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Link Parent Modal */}
      <Modal isOpen={parentModal} onClose={() => setParentModal(false)} title="Create Read-Only Parent Login">
        <form onSubmit={handleCreateParent} className="space-y-4">
          <div>
            <label className="label-text">Parent / Guardian Name</label>
            <input
              type="text"
              required
              value={parentForm.parentName}
              onChange={(e) => setParentForm({ ...parentForm, parentName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Linked Student</label>
            <select
              required
              value={parentForm.studentId}
              onChange={(e) => setParentForm({ ...parentForm, studentId: e.target.value })}
              className="input-field"
            >
              <option value="">Select student...</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.studentName} ({st.registrationNumber})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Parent Email</label>
            <input
              type="email"
              required
              value={parentForm.email}
              onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Username</label>
              <input
                type="text"
                value={parentForm.username}
                onChange={(e) => setParentForm({ ...parentForm, username: e.target.value })}
                placeholder="Auto if blank"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Password</label>
              <input
                type="password"
                minLength={6}
                value={parentForm.password}
                onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
                placeholder="Default: Parent@123"
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setParentModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating...' : 'Create Parent Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Admin Modal */}
      <Modal isOpen={adminModal} onClose={() => setAdminModal(false)} title="Create Admin Account">
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div>
            <label className="label-text">Username</label>
            <input
              type="text"
              required
              minLength={3}
              value={adminForm.username}
              onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email</label>
            <input
              type="email"
              required
              value={adminForm.email}
              onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={adminForm.password}
              onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setAdminModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        loading={saving}
        title="Confirm Deletion"
        message="Are you sure you want to permanently remove this account record?"
      />
    </AppLayout>
  );
}
