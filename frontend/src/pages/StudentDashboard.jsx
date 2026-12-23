import React, { useEffect, useState } from 'react';
import { BookOpen, Award, CheckCircle2, Download, Printer } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resultsService } from '../services/resultsService';
import { extractErrorMessage } from '../services/api';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!user?.linkedStudentId) {
      setLoading(false);
      return;
    }
    resultsService
      .getStudentReport(user.linkedStudentId)
      .then(setReport)
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load student results')))
      .finally(() => setLoading(false));
  }, [user, toast]);

  const handleDownloadPdf = async () => {
    if (!report?.student?.id) return;
    setDownloading(true);
    try {
      await resultsService.downloadStudentPdf(
        report.student.id,
        `EduTrack_Result_${report.student.registrationNumber}.pdf`
      );
      toast.success('PDF result report downloaded');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to download PDF report'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AppLayout title="Student Dashboard">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading your academic results..." />
      ) : !report ? (
        <div className="card-panel p-8 text-center text-slate-500">
          Student profile could not be loaded.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Student Header Card */}
          <div className="rounded-2xl bg-gradient-to-r from-navy-800 to-navy-700 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">{report.collegeName}</p>
              <h2 className="text-2xl font-bold mt-1">{report.student.studentName}</h2>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-200 mt-1.5">
                <span>
                  Reg. No: <strong className="font-mono text-white">{report.student.registrationNumber}</strong>
                </span>
                <span>
                  Class: <strong className="text-white">{report.student.className}</strong>
                </span>
                <span>
                  Email: <strong className="text-white">{report.student.email}</strong>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 no-print">
              <button type="button" onClick={() => window.print()} className="btn-secondary">
                <Printer className="w-4 h-4" />
                Print
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="btn-primary bg-sky-500 hover:bg-sky-400"
              >
                <Download className="w-4 h-4" />
                {downloading ? 'Generating...' : 'Download PDF'}
              </button>
            </div>
          </div>

          {/* KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Subjects"
              value={report.totalSubjects}
              subtitle={`${report.passedSubjects} Passed / ${report.failedSubjects} Failed`}
              icon={BookOpen}
              accent="navy"
            />
            <StatCard
              title="Avg. Converted Marks"
              value={`${Number(report.averageConvertedMarks).toFixed(2)} / 40`}
              subtitle={`Overall: ${Number(report.overallPercentage).toFixed(2)}%`}
              icon={Award}
              accent="sky"
            />
            <StatCard
              title="Overall Status"
              value={report.overallStatus}
              subtitle="Min 30/50 each IT & 60/100 total"
              icon={CheckCircle2}
              accent={report.overallStatus === 'PASS' ? 'emerald' : report.overallStatus === 'FAIL' ? 'red' : 'amber'}
            />
          </div>

          {/* Subject-wise Marks Table */}
          <div className="card-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-navy-800 text-base">Subject-Wise Internal Examination Marks</h3>
              <span className="text-xs text-slate-500">Converted Formula: ((IT1 + IT2) / 100) × 40</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5">Subject Code</th>
                    <th className="px-4 py-3.5">Subject Name</th>
                    <th className="px-4 py-3.5 text-center">IT1 /50</th>
                    <th className="px-4 py-3.5 text-center">IT2 /50</th>
                    <th className="px-4 py-3.5 text-center">Total /100</th>
                    <th className="px-4 py-3.5 text-center">Converted /40</th>
                    <th className="px-4 py-3.5 text-center">Grade</th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.marks.map((m) => (
                    <tr key={m.id} className="hover:bg-sky-50/40">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700">{m.subjectCode}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{m.subjectName}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{Number(m.internalTest1).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{Number(m.internalTest2).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center font-semibold tabular-nums">{Number(m.totalMarks).toFixed(2)}</td>
                      <td className="px-4 py-3 text-center font-bold text-navy-700 tabular-nums">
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
                  {report.marks.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                        No internal marks have been published for you yet.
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
