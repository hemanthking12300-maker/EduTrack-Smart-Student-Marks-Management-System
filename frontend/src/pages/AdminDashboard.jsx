import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { dashboardService } from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    dashboardService
      .getAdminDashboard()
      .then(setData)
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load admin dashboard')))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <AppLayout title="Admin Dashboard">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading college overview..." />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Students"
              value={data?.totalStudents ?? 0}
              subtitle="Registered students"
              icon={GraduationCap}
              accent="navy"
            />
            <StatCard
              title="Total Teachers"
              value={data?.totalTeachers ?? 0}
              subtitle="Faculty members"
              icon={Users}
              accent="sky"
            />
            <StatCard
              title="Total Subjects"
              value={data?.totalSubjects ?? 0}
              subtitle="Active curriculum"
              icon={BookOpen}
              accent="amber"
            />
            <StatCard
              title="Total Marks Records"
              value={data?.totalMarksRecords ?? 0}
              subtitle={`${data?.passCount ?? 0} Pass / ${data?.failCount ?? 0} Fail`}
              icon={ClipboardList}
              accent="emerald"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to="/admin/students" className="card-panel p-4 hover:border-sky-400 transition-all group">
              <p className="text-sm font-bold text-navy-800 group-hover:text-sky-600 flex items-center justify-between">
                Manage Students <ArrowRight className="w-4 h-4" />
              </p>
              <p className="text-xs text-slate-500 mt-1">Add, edit & delete student profiles</p>
            </Link>
            <Link to="/admin/teachers" className="card-panel p-4 hover:border-sky-400 transition-all group">
              <p className="text-sm font-bold text-navy-800 group-hover:text-sky-600 flex items-center justify-between">
                Teachers & Accounts <ArrowRight className="w-4 h-4" />
              </p>
              <p className="text-xs text-slate-500 mt-1">Assign subjects & parent logins</p>
            </Link>
            <Link to="/marks/entry" className="card-panel p-4 hover:border-sky-400 transition-all group">
              <p className="text-sm font-bold text-navy-800 group-hover:text-sky-600 flex items-center justify-between">
                Marks Entry <ArrowRight className="w-4 h-4" />
              </p>
              <p className="text-xs text-slate-500 mt-1">Enter or update IT1 & IT2 marks</p>
            </Link>
            <Link to="/reports" className="card-panel p-4 hover:border-sky-400 transition-all group">
              <p className="text-sm font-bold text-navy-800 group-hover:text-sky-600 flex items-center justify-between">
                Reports & Rules <ArrowRight className="w-4 h-4" />
              </p>
              <p className="text-xs text-slate-500 mt-1">Grade thresholds & college name</p>
            </Link>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Subject-wise performance overview */}
            <div className="lg:col-span-6 card-panel overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-navy-800 text-base">Subject-Wise Performance Overview</h3>
                <Link to="/reports" className="text-xs font-semibold text-sky-600 hover:underline">
                  Full Reports
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3 text-center">Evaluated</th>
                      <th className="px-4 py-3 text-center">Avg /40</th>
                      <th className="px-4 py-3 text-center">Pass Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(data?.subjectOverview || []).map((sub) => (
                      <tr key={sub.subjectId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-navy-800">{sub.subjectCode}</div>
                          <div className="text-xs text-slate-500 truncate max-w-[200px]">{sub.subjectName}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="font-semibold text-slate-800">{sub.totalEvaluated}</div>
                          <div className="text-[11px] text-slate-500 flex items-center justify-center gap-2">
                            <span className="text-emerald-600 inline-flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> {sub.passCount}
                            </span>
                            <span className="text-red-600 inline-flex items-center gap-0.5">
                              <XCircle className="w-3 h-3" /> {sub.failCount}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-navy-700">
                          {Number(sub.averageConverted).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                            {Number(sub.passRate).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                    {(!data?.subjectOverview || data.subjectOverview.length === 0) && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                          No subjects configured yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Marks Entries */}
            <div className="lg:col-span-6 card-panel overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-navy-800 text-base">Recent Marks Entries</h3>
                <Link to="/marks/manage" className="text-xs font-semibold text-sky-600 hover:underline">
                  Manage All
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3 text-center">Conv /40</th>
                      <th className="px-4 py-3 text-center">Grade</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(data?.recentMarks || []).map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">{m.studentName}</div>
                          <div className="text-xs font-mono text-slate-500">{m.registrationNumber}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs font-semibold text-navy-700">{m.subjectCode}</span>
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-navy-700">
                          {Number(m.convertedMarks).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <GradeBadge grade={m.grade} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <ResultBadge result={m.result} />
                        </td>
                      </tr>
                    ))}
                    {(!data?.recentMarks || data.recentMarks.length === 0) && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                          No marks entered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
