import React, { useEffect, useState } from 'react';
import { ShieldCheck, BookOpen, Award, CheckCircle2, Download, Printer } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resultsService } from '../services/resultsService';
import { extractErrorMessage } from '../services/api';

export default function ParentDashboard() {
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
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load linked student results')))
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
    <AppLayout title="Parent Dashboard (Read-Only)">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading ward academic report..." />
      ) : !report ? (
        <div className="card-panel p-8 text-center text-slate-500">
          Linked student record not found.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl bg-gradient-to-r from-navy-800 to-navy-700 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-400/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                Read-Only Parent Access &bull; Guardian: {user?.displayName}
              </div>
              <h2 className="text-2xl font-bold mt-2">{report.student.studentName}</h2>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-200 mt-1">
                <span>
                  Reg. No: <strong className="font-mono text-white">{report.student.registrationNumber}</strong>
                </span>
                <span>
                  Class: <strong className="text-white">{report.student.className}</strong>
                </span>
                <span>{report.collegeName}</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Evaluated Subjects"
              value={report.totalSubjects}
              subtitle={`${report.passedSubjects} Passed / ${report.failedSubjects} Failed`}
              icon={BookOpen}
              accent="navy"
            />
            <StatCard
              title="Avg. Converted (/40)"
              value={`${Number(report.averageConvertedMarks).toFixed(2)} / 40`}
              subtitle={`Percentage: ${Number(report.overallPercentage).toFixed(2)}%`}
              icon={Award}
              accent="sky"
            />
            <StatCard
              title="Overall Result"
              value={report.overallStatus}
              subtitle="Academic standing"
              icon={CheckCircle2}
              accent={report.overallStatus === 'PASS' ? 'emerald' : report.overallStatus === 'FAIL' ? 'red' : 'amber'}
            />
          </div>

          <div className="card-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="font-bold text-navy-800 text-base">Linked Student Internal Marks Statement</h3>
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
                    <th className="px-4 py-3.5 text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.marks.map((m) => (
                    <tr key={m.id} className="hover:bg-sky-50/40">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-navy-700">{m.subjectCode}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{m.subjectName}</td>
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
                  {report.marks.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                        No marks recorded yet for this student.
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
