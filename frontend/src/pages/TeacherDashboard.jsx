import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, CheckSquare, Clock, ClipboardEdit, ArrowRight } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { dashboardService } from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function TeacherDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    dashboardService
      .getTeacherDashboard()
      .then(setData)
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load teacher dashboard')))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <AppLayout title="Teacher Dashboard">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading faculty workspace..." />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-navy-800 to-navy-700 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">Faculty Workspace</p>
              <h2 className="text-xl sm:text-2xl font-bold mt-1">{data?.teacher?.teacherName}</h2>
              <p className="text-sm text-slate-300 mt-0.5">
                {data?.teacher?.department || 'Academic Department'} &bull; {data?.teacher?.email}
              </p>
            </div>
            <Link to="/marks/entry" className="btn-primary bg-sky-500 hover:bg-sky-400 shrink-0">
              <ClipboardEdit className="w-4 h-4" />
              Enter Student Marks
            </Link>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Assigned Subjects"
              value={data?.assignedSubjectsCount ?? 0}
              subtitle="Courses taught"
              icon={BookOpen}
              accent="navy"
            />
            <StatCard
              title="Total Students"
              value={data?.totalStudents ?? 0}
              subtitle="Active enrolled students"
              icon={GraduationCap}
              accent="sky"
            />
            <StatCard
              title="Marks Entered"
              value={data?.marksEntered ?? 0}
              subtitle="Recorded evaluations"
              icon={CheckSquare}
              accent="emerald"
            />
            <StatCard
              title="Pending Marks Entries"
              value={data?.pendingMarksEntries ?? 0}
              subtitle="Across assigned subjects"
              icon={Clock}
              accent="amber"
            />
          </div>

          {/* Assigned Subjects */}
          <div className="card-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-800 text-base">My Assigned Subjects</h3>
              <Link to="/results" className="text-xs font-semibold text-sky-600 hover:underline">
                View Subject Results
              </Link>
            </div>
            {(data?.assignedSubjects || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No subjects assigned yet. Contact the administrator to assign subjects.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {data.assignedSubjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded bg-navy-100 text-navy-800 font-mono text-xs font-bold">
                        {sub.subjectCode}
                      </span>
                      <p className="font-semibold text-slate-800 text-sm mt-1.5 truncate">{sub.subjectName}</p>
                    </div>
                    <Link
                      to={`/marks/entry?subjectId=${sub.id}`}
                      className="p-2 rounded-lg bg-white border border-slate-200 text-sky-600 hover:bg-sky-50 shrink-0"
                      title="Enter marks for this subject"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Results */}
          <div className="card-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-navy-800 text-base">Recent Results Entered</h3>
              <Link to="/marks/manage" className="text-xs font-semibold text-sky-600 hover:underline">
                Manage All Marks
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3 text-center">IT1 /50</th>
                    <th className="px-4 py-3 text-center">IT2 /50</th>
                    <th className="px-4 py-3 text-center">Total /100</th>
                    <th className="px-4 py-3 text-center">Conv /40</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3 text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(data?.recentResults || []).map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{m.studentName}</div>
                        <div className="text-xs font-mono text-slate-500">{m.registrationNumber}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-semibold text-navy-700">{m.subjectCode}</span>
                        <div className="text-xs text-slate-500">{m.subjectName}</div>
                      </td>
                      <td className="px-4 py-3 text-center">{Number(m.internalTest1).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">{Number(m.internalTest2).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center font-semibold">{Number(m.totalMarks).toFixed(2)}</td>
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
                  {(!data?.recentResults || data.recentResults.length === 0) && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                        No marks records found yet for your assigned subjects.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
