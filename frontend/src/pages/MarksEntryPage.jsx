import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Save, RefreshCw, RotateCcw, Search, Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GradeBadge, ResultBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { studentService } from '../services/studentService';
import { subjectService } from '../services/subjectService';
import { marksService } from '../services/marksService';
import { settingsService } from '../services/settingsService';
import { extractErrorMessage } from '../services/api';

export default function MarksEntryPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [existingMarks, setExistingMarks] = useState([]);
  const [gradeRules, setGradeRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [studentSearch, setStudentSearch] = useState('');
  const [studentId, setStudentId] = useState(searchParams.get('studentId') || '');
  const [subjectId, setSubjectId] = useState(searchParams.get('subjectId') || '');
  const [it1, setIt1] = useState('');
  const [it2, setIt2] = useState('');

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [stData, subData, marksData, rulesData] = await Promise.all([
        studentService.getAll(),
        subjectService.getAll(user?.role === 'TEACHER'),
        marksService.getAll(),
        settingsService.getGradeRules(),
      ]);
      setStudents(stData);
      setSubjects(subData);
      setExistingMarks(marksData);
      setGradeRules(rulesData);

      // If markId passed via query param, prefill it
      const editMarkId = searchParams.get('markId');
      if (editMarkId) {
        const found = marksData.find((m) => String(m.id) === editMarkId);
        if (found) {
          setStudentId(String(found.studentId));
          setSubjectId(String(found.subjectId));
          setIt1(String(found.internalTest1));
          setIt2(String(found.internalTest2));
        }
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load marks entry data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.registrationNumber.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const selectedStudent = useMemo(
    () => students.find((s) => String(s.id) === String(studentId)) || null,
    [students, studentId]
  );

  const selectedSubject = useMemo(
    () => subjects.find((s) => String(s.id) === String(subjectId)) || null,
    [subjects, subjectId]
  );

  const existingRecord = useMemo(() => {
    if (!studentId || !subjectId) return null;
    return (
      existingMarks.find(
        (m) => String(m.studentId) === String(studentId) && String(m.subjectId) === String(subjectId)
      ) || null
    );
  }, [existingMarks, studentId, subjectId]);

  // Auto-populate marks when selecting a student+subject pair that already has marks
  useEffect(() => {
    if (existingRecord) {
      setIt1(String(existingRecord.internalTest1));
      setIt2(String(existingRecord.internalTest2));
    }
  }, [existingRecord]);

  // Live calculation preview (mirrors backend MarksCalculationService exactly)
  const preview = useMemo(() => {
    const n1 = parseFloat(it1);
    const n2 = parseFloat(it2);
    const valid1 = !Number.isNaN(n1) && n1 >= 0 && n1 <= 50;
    const valid2 = !Number.isNaN(n2) && n2 >= 0 && n2 <= 50;

    if (it1 === '' || it2 === '' || !valid1 || !valid2) {
      return {
        isValid: false,
        error:
          (it1 !== '' && !valid1) || (it2 !== '' && !valid2)
            ? 'Marks must be between 0 and 50'
            : null,
      };
    }

    const total = Math.round((n1 + n2) * 100) / 100;
    const converted = Math.round(((total / 100) * 40) * 100) / 100;
    const it1Pass = n1 >= 30;
    const it2Pass = n2 >= 30;
    const combinedPass = total >= 60;
    const result = it1Pass && it2Pass && combinedPass ? 'PASS' : 'FAIL';

    let reason = 'Meets all passing criteria';
    if (!it1Pass && !it2Pass) reason = 'Both IT1 and IT2 are below 30/50';
    else if (!it1Pass) reason = 'IT1 is below individual passing mark (30/50)';
    else if (!it2Pass) reason = 'IT2 is below individual passing mark (30/50)';
    else if (!combinedPass) reason = 'Combined total is below 60/100';

    let grade = 'F';
    if (result === 'PASS') {
      const sorted = [...gradeRules].sort((a, b) => Number(b.minimumMark) - Number(a.minimumMark));
      const matched = sorted.find((r) => converted >= Number(r.minimumMark));
      grade = matched ? matched.grade : 'B+';
    }

    return {
      isValid: true,
      it1: n1.toFixed(2),
      it2: n2.toFixed(2),
      total: total.toFixed(2),
      converted: converted.toFixed(2),
      grade,
      result,
      reason,
    };
  }, [it1, it2, gradeRules]);

  const handleReset = () => {
    setStudentId('');
    setSubjectId('');
    setIt1('');
    setIt2('');
    setStudentSearch('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!studentId || !subjectId) {
      toast.error('Please select both a student and a subject');
      return;
    }
    if (!preview.isValid) {
      toast.error(preview.error || 'Enter valid IT1 and IT2 marks between 0 and 50');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        studentId: Number(studentId),
        subjectId: Number(subjectId),
        internalTest1: Number(it1),
        internalTest2: Number(it2),
      };

      if (existingRecord) {
        await marksService.update(existingRecord.id, payload);
        toast.success('Marks updated and recalculated on server!');
      } else {
        await marksService.create(payload);
        toast.success('Marks saved and calculated on server!');
      }

      const refreshed = await marksService.getAll();
      setExistingMarks(refreshed);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save marks'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Marks Entry">
      {loading ? (
        <LoadingSpinner fullScreen label="Loading students and subjects..." />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Marks Entry Form */}
          <div className="lg:col-span-7 card-panel p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-navy-800">Internal Examination Marks Entry</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Totals, 40-mark conversion, grade, and pass/fail status are computed automatically.
                </p>
              </div>
              {existingRecord && (
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold border border-amber-200">
                  Existing Record Loaded
                </span>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Searchable Student Filter */}
              <div>
                <label className="label-text">Search Student (Name or Reg. Number)</label>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Type name or registration number to filter..."
                    className="input-field pl-10"
                  />
                </div>
                <label className="label-text">1 & 2. Student Name & Registration Number</label>
                <select
                  required
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    setIt1('');
                    setIt2('');
                  }}
                  className="input-field"
                >
                  <option value="">-- Select Student --</option>
                  {filteredStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentName} ({s.registrationNumber}) – {s.className}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject Select */}
              <div>
                <label className="label-text">3 & 4. Subject Code & Subject Name</label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    setIt1('');
                    setIt2('');
                  }}
                  className="input-field"
                >
                  <option value="">-- Select Subject --</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subjectCode} – {sub.subjectName}
                    </option>
                  ))}
                </select>
                {subjects.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    No assigned subjects found for your account. Ask Admin to assign subjects.
                  </p>
                )}
              </div>

              {/* Read-only Student/Subject summary */}
              {(selectedStudent || selectedSubject) && (
                <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Selected Student</span>
                    <strong className="text-navy-800">
                      {selectedStudent ? `${selectedStudent.studentName} (${selectedStudent.registrationNumber})` : '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Selected Subject</span>
                    <strong className="text-navy-800">
                      {selectedSubject ? `${selectedSubject.subjectCode} – ${selectedSubject.subjectName}` : '—'}
                    </strong>
                  </div>
                </div>
              )}

              {/* Internal Test Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="label-text">5. Internal Test 1 Marks (0–50)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="50"
                    required
                    value={it1}
                    onChange={(e) => setIt1(e.target.value)}
                    placeholder="e.g., 40"
                    className="input-field font-semibold text-base"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Individual passing mark: 30 / 50</p>
                </div>
                <div>
                  <label className="label-text">6. Internal Test 2 Marks (0–50)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="50"
                    required
                    value={it2}
                    onChange={(e) => setIt2(e.target.value)}
                    placeholder="e.g., 35"
                    className="input-field font-semibold text-base"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Individual passing mark: 30 / 50</p>
                </div>
              </div>

              {preview.error && (
                <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{preview.error}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-200">
                <button
                  type="submit"
                  disabled={submitting || Boolean(existingRecord)}
                  className="btn-primary"
                >
                  <Save className="w-4 h-4" />
                  {submitting && !existingRecord ? 'Saving...' : 'Save Marks'}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !existingRecord}
                  className="btn-primary bg-sky-600 hover:bg-sky-700"
                >
                  <RefreshCw className="w-4 h-4" />
                  {submitting && existingRecord ? 'Updating...' : 'Update Marks'}
                </button>
                <button type="button" onClick={handleReset} className="btn-secondary ml-auto">
                  <RotateCcw className="w-4 h-4" />
                  Reset Form
                </button>
              </div>
            </form>
          </div>

          {/* Live Automated Calculation Panel */}
          <div className="lg:col-span-5 space-y-4">
            <div className="card-panel p-6 bg-gradient-to-br from-navy-800 to-navy-900 text-white">
              <div className="flex items-center gap-2.5 border-b border-white/15 pb-3.5 mb-5">
                <Calculator className="w-5 h-5 text-sky-300" />
                <h3 className="font-bold text-base">Live Calculation Preview</h3>
              </div>

              {preview.isValid ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <span className="text-xs text-slate-300">IT1 Marks</span>
                      <p className="text-xl font-bold mt-1">{preview.it1} / 50</p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <span className="text-xs text-slate-300">IT2 Marks</span>
                      <p className="text-xl font-bold mt-1">{preview.it2} / 50</p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <span className="text-xs text-slate-300">Total Marks</span>
                      <p className="text-xl font-bold mt-1">{preview.total} / 100</p>
                    </div>
                    <div className="bg-sky-500/20 border border-sky-400/30 rounded-xl p-3.5">
                      <span className="text-xs text-sky-200">Converted Marks</span>
                      <p className="text-xl font-extrabold text-sky-300 mt-1">{preview.converted} / 40</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 text-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase">Grade & Result</span>
                      <div className="flex items-center gap-2.5 mt-1">
                        <GradeBadge grade={preview.grade} />
                        <ResultBadge result={preview.result} />
                      </div>
                    </div>
                    {preview.result === 'PASS' ? (
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-red-500" />
                    )}
                  </div>

                  <p className="text-xs text-sky-200 bg-white/5 rounded-lg p-3 border border-white/10">
                    Evaluation Note: {preview.reason}
                  </p>
                </div>
              ) : (
                <div className="py-10 text-center text-slate-300 text-sm space-y-2">
                  <p>Enter valid Internal Test 1 and Internal Test 2 scores (0–50) to preview calculations.</p>
                  <p className="text-xs text-sky-300 font-mono">Converted = ((IT1 + IT2) / 100) × 40</p>
                </div>
              )}
            </div>

            <div className="card-panel p-5 text-xs text-slate-600 space-y-2">
              <h4 className="font-bold text-navy-800 text-sm">Pass Criteria Rules</h4>
              <ul className="list-disc pl-4 space-y-1">
                <li>Internal Test 1 minimum passing mark: <strong>30 / 50</strong></li>
                <li>Internal Test 2 minimum passing mark: <strong>30 / 50</strong></li>
                <li>Combined minimum passing mark: <strong>60 / 100</strong> (<strong>24 / 40</strong> converted)</li>
                <li>Duplicate records for the same student and subject are prevented automatically.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
