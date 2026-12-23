import React, { useEffect, useState, useCallback } from 'react';
import { Download, Printer, FileText, UserCheck } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ResultTable from '../components/marks/ResultTable';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resultsService } from '../services/resultsService';
import { marksService } from '../services/marksService';
import { studentService } from '../services/studentService';
import { subjectService } from '../services/subjectService';
import { extractErrorMessage } from '../services/api';

export default function StudentResultPage() {
  const { user, collegeName } = useAuth();
  const toast = useToast();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Staff view state
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [allMarks, setAllMarks] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  // Official student report card (used by Student, Parent, or Staff when student selected)
  const [report, setReport] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isStaff) {
        const [stData, subData, mData] = await Promise.all([
          studentService.getAll(),
          subjectService.getAll(user?.role === 'TEACHER'),
          marksService.getAll(),
        ]);
        setStudents(stData);
        setSubjects(subData);
        setAllMarks(mData);
      } else if (user?.linkedStudentId) {
        const rep = await resultsService.getStudentReport(user.linkedStudentId);
        setReport(rep);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load results'));
    } finally {
      setLoading(false);
    }
  }, [isStaff, user, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isStaff || !selectedStudentId) {
      if (isStaff) setReport(null);
      return;
    }
    resultsService
      .getStudentReport(selectedStudentId)
      .then(setReport)
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load student report')));
  }, [isStaff, selectedStudentId, toast]);

  const handleDownloadPdf = async (targetStudentId, regNo) => {
    setDownloading(true);
    try {
      await resultsService.downloadStudentPdf(
        targetStudentId,
        `EduTrack_Result_${regNo || targetStudentId}.pdf`
      );
      toast.success('Official PDF result sheet downloaded');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to download PDF report'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AppLayout title="Student Results & Reports">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading result records..." />
      ) : (
        <div className="space-y-6">
          {/* Staff Student Selector for Individual PDF Report */}
          {isStaff && (
            <div className="card-panel p-5 no-print">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex-1 max-w-lg">
                  <label className="label-text">Generate Individual Student Result Sheet & PDF</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">-- View All Students Table (or pick a student for official report) --</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.studentName} ({s.registrationNumber}) – {s.className}
                      </option>
                    ))}
                  </select>
                </div>
                {report && (
                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={() => window.print()} className="btn-secondary">
                      <Printer className="w-4 h-4" />
                      Print Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(report.student.id, report.student.registrationNumber)}
                      disabled={downloading}
                      className="btn-primary"
                    >
                      <Download className="w-4 h-4" />
                      {downloading ? 'Generating PDF...' : 'Download Student PDF'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Official Result Sheet Card */}
          {report && (
            <div className="card-panel overflow-hidden">
              <div className="bg-navy-800 text-white p-6 text-center space-y-1">
                <p className="text-xs uppercase tracking-widest text-sky-300 font-semibold">
                  {report.collegeName || collegeName}
                </p>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  EduTrack – Smart Student Marks Management System
                </h3>
                <p className="text-xs text-slate-300">INTERNAL ASSESSMENT RESULT STATEMENT</p>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Student Name</span>
                    <strong className="text-navy-800">{report.student.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Registration Number</span>
                    <strong className="font-mono text-navy-800">{report.student.registrationNumber}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Class / Semester</span>
                    <strong className="text-navy-800">{report.student.className}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Overall Status</span>
                    <span
                      className={`font-bold ${
                        report.overallStatus === 'PASS'
                          ? 'text-emerald-700'
                          : report.overallStatus === 'FAIL'
                          ? 'text-red-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {report.overallStatus} ({Number(report.averageConvertedMarks).toFixed(2)} / 40 Avg)
                    </span>
                  </div>
                </div>

                <ResultTable
                  records={report.marks}
                  showStudentCols={false}
                  showActions={false}
                  onPrint={() => window.print()}
                  onDownloadPdf={() =>
                    handleDownloadPdf(report.student.id, report.student.registrationNumber)
                  }
                  downloadingPdf={downloading}
                />
              </div>
            </div>
          )}

          {/* Staff Full Searchable Result Table when no single student selected */}
          {isStaff && !selectedStudentId && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <FileText className="w-4 h-4 text-navy-700" />
                <span>
                  Showing all accessible marks records. Select a student above to generate their official PDF result sheet.
                </span>
              </div>
              <ResultTable
                records={allMarks}
                subjects={subjects}
                showStudentCols={true}
                showActions={false}
                onPrint={() => window.print()}
              />
            </div>
          )}

          {!isStaff && !report && (
            <div className="card-panel p-8 text-center text-slate-500 flex flex-col items-center gap-2">
              <UserCheck className="w-8 h-8 text-slate-400" />
              <p>No student profile linked to your account.</p>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
