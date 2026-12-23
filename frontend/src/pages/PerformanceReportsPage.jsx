import React, { useEffect, useState, useCallback } from 'react';
import { BarChart3, Building2, SlidersHorizontal, Plus, Pencil, Trash2, Save } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resultsService } from '../services/resultsService';
import { settingsService } from '../services/settingsService';
import { extractErrorMessage } from '../services/api';

export default function PerformanceReportsPage() {
  const { user, collegeName, setCollegeName } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const toast = useToast();

  const [performance, setPerformance] = useState([]);
  const [gradeRules, setGradeRules] = useState([]);
  const [collegeInput, setCollegeInput] = useState(collegeName);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const [ruleModal, setRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleForm, setRuleForm] = useState({ minimumMark: '', grade: '', description: '' });
  const [savingRule, setSavingRule] = useState(false);
  const [deleteRuleTarget, setDeleteRuleTarget] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const [perfData, rulesData, settingsData] = await Promise.all([
        resultsService.getPerformance(),
        settingsService.getGradeRules(),
        settingsService.getPublicSettings(),
      ]);
      setPerformance(perfData);
      setGradeRules(rulesData);
      if (settingsData?.collegeName) {
        setCollegeInput(settingsData.collegeName);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load performance reports'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleSaveCollegeName = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await settingsService.updateSettings({ collegeName: collegeInput });
      setCollegeName(updated.collegeName);
      toast.success('College name updated for dashboards and PDF reports');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update college name'));
    } finally {
      setSavingSettings(false);
    }
  };

  const openCreateRule = () => {
    setEditingRule(null);
    setRuleForm({ minimumMark: '', grade: '', description: '' });
    setRuleModal(true);
  };

  const openEditRule = (rule) => {
    setEditingRule(rule);
    setRuleForm({
      minimumMark: String(rule.minimumMark),
      grade: rule.grade,
      description: rule.description,
    });
    setRuleModal(true);
  };

  const handleSaveRule = async (e) => {
    e.preventDefault();
    setSavingRule(true);
    try {
      const payload = {
        minimumMark: Number(ruleForm.minimumMark),
        grade: ruleForm.grade,
        description: ruleForm.description,
      };
      if (editingRule) {
        await settingsService.updateGradeRule(editingRule.id, payload);
        toast.success('Grade rule updated and marks recalculated');
      } else {
        await settingsService.createGradeRule(payload);
        toast.success('Grade rule created and marks recalculated');
      }
      setRuleModal(false);
      loadReports();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save grade rule'));
    } finally {
      setSavingRule(false);
    }
  };

  const handleDeleteRule = async () => {
    if (!deleteRuleTarget) return;
    setSavingRule(true);
    try {
      await settingsService.deleteGradeRule(deleteRuleTarget.id);
      toast.success('Grade rule deleted and marks recalculated');
      setDeleteRuleTarget(null);
      loadReports();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete grade rule'));
    } finally {
      setSavingRule(false);
    }
  };

  return (
    <AppLayout title="Performance Reports & Grading Configuration">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading analytics and rules..." />
      ) : (
        <div className="space-y-6">
          {/* Subject-wise Performance Table */}
          <div className="card-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-navy-700" />
              <div>
                <h3 className="font-bold text-navy-800 text-base">Subject-Wise Academic Performance Analytics</h3>
                <p className="text-xs text-slate-500">Average scores, pass/fail distribution, and pass percentages</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5">Subject Code</th>
                    <th className="px-4 py-3.5">Subject Name</th>
                    <th className="px-4 py-3.5">Faculty</th>
                    <th className="px-4 py-3.5 text-center">Evaluated</th>
                    <th className="px-4 py-3.5 text-center">Pass</th>
                    <th className="px-4 py-3.5 text-center">Fail</th>
                    <th className="px-4 py-3.5 text-center">Avg /100</th>
                    <th className="px-4 py-3.5 text-center">Avg /40</th>
                    <th className="px-4 py-3.5 w-44">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {performance.map((p) => {
                    const rate = Number(p.passRate || 0);
                    return (
                      <tr key={p.subjectId} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700">{p.subjectCode}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{p.subjectName}</td>
                        <td className="px-4 py-3 text-slate-600">{p.teacherName}</td>
                        <td className="px-4 py-3 text-center font-semibold">{p.totalEvaluated}</td>
                        <td className="px-4 py-3 text-center text-emerald-700 font-bold">{p.passCount}</td>
                        <td className="px-4 py-3 text-center text-red-700 font-bold">{p.failCount}</td>
                        <td className="px-4 py-3 text-center tabular-nums">{Number(p.averageTotal).toFixed(2)}</td>
                        <td className="px-4 py-3 text-center font-bold text-navy-700 tabular-nums">
                          {Number(p.averageConverted).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${Math.min(100, Math.max(0, rate))}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-700 w-10 text-right">
                              {rate.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {performance.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                        No subjects available for performance analytics.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Configurable Grade Thresholds */}
            <div className="lg:col-span-7 card-panel overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-navy-700" />
                  <div>
                    <h3 className="font-bold text-navy-800 text-base">Grade Threshold Rules (Out of 40)</h3>
                    <p className="text-xs text-slate-500">
                      {isAdmin
                        ? 'Configurable by Admin; updating rules automatically recalculates stored grades.'
                        : 'Current institution grading scale based on converted marks out of 40.'}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <button onClick={openCreateRule} className="btn-primary py-1.5 px-3 text-xs">
                    <Plus className="w-3.5 h-3.5" />
                    Add Rule
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Min Converted Mark (/40)</th>
                      <th className="px-4 py-3">Grade</th>
                      <th className="px-4 py-3">Description</th>
                      {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {gradeRules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono font-bold text-navy-800">
                          &ge; {Number(rule.minimumMark).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 font-bold text-sky-700">{rule.grade}</td>
                        <td className="px-4 py-3 text-slate-600">{rule.description}</td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <button
                              onClick={() => openEditRule(rule)}
                              className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 mr-1"
                              title="Edit rule"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteRuleTarget(rule)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              title="Delete rule"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Configurable College Name */}
            <div className="lg:col-span-5 card-panel p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <Building2 className="w-5 h-5 text-navy-700" />
                <div>
                  <h3 className="font-bold text-navy-800 text-base">Institution Header Settings</h3>
                  <p className="text-xs text-slate-500">Displayed on portals and official PDF result sheets</p>
                </div>
              </div>
              {isAdmin ? (
                <form onSubmit={handleSaveCollegeName} className="space-y-4">
                  <div>
                    <label className="label-text">College / Institution Name</label>
                    <input
                      type="text"
                      required
                      value={collegeInput}
                      onChange={(e) => setCollegeInput(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={savingSettings} className="btn-primary">
                    <Save className="w-4 h-4" />
                    {savingSettings ? 'Saving...' : 'Save Institution Name'}
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                  <span className="text-xs text-slate-500 block">Configured Institution</span>
                  <strong className="text-navy-800">{collegeName}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Grade Rule Modal */}
      <Modal
        isOpen={ruleModal}
        onClose={() => setRuleModal(false)}
        title={editingRule ? 'Edit Grade Rule' : 'Add Grade Rule'}
      >
        <form onSubmit={handleSaveRule} className="space-y-4">
          <div>
            <label className="label-text">Minimum Converted Mark (0–40)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="40"
              required
              value={ruleForm.minimumMark}
              onChange={(e) => setRuleForm({ ...ruleForm, minimumMark: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Grade Symbol</label>
            <input
              type="text"
              required
              maxLength={10}
              value={ruleForm.grade}
              onChange={(e) => setRuleForm({ ...ruleForm, grade: e.target.value })}
              placeholder="e.g., O, A+, A, B+"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <input
              type="text"
              required
              value={ruleForm.description}
              onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
              placeholder="e.g., Distinction / Outstanding"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setRuleModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={savingRule} className="btn-primary">
              {savingRule ? 'Saving...' : 'Save Rule'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteRuleTarget)}
        onClose={() => setDeleteRuleTarget(null)}
        onConfirm={handleDeleteRule}
        loading={savingRule}
        title="Delete Grade Rule"
        message={`Delete grade rule '${deleteRuleTarget?.grade}' (≥ ${deleteRuleTarget?.minimumMark})? Existing marks will be recalculated.`}
      />
    </AppLayout>
  );
}
