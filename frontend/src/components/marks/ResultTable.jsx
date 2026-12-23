import React, { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Printer,
  Download,
  Pencil,
  Trash2,
} from 'lucide-react';
import { GradeBadge, ResultBadge } from '../common/StatusBadge';

export default function ResultTable({
  records = [],
  subjects = [],
  showActions = false,
  showStudentCols = true,
  onEdit,
  onDelete,
  onDownloadPdf,
  onPrint,
  downloadingPdf = false,
}) {
  const [searchName, setSearchName] = useState('');
  const [searchReg, setSearchReg] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [sortField, setSortField] = useState('studentName');
  const [sortDir, setSortDir] = useState('asc');

  const subjectOptions = useMemo(() => {
    if (subjects.length > 0) return subjects;
    const map = new Map();
    records.forEach((r) => {
      if (!map.has(r.subjectId)) {
        map.set(r.subjectId, { id: r.subjectId, subjectCode: r.subjectCode, subjectName: r.subjectName });
      }
    });
    return Array.from(map.values());
  }, [records, subjects]);

  const filtered = useMemo(() => {
    const qName = searchName.trim().toLowerCase();
    const qReg = searchReg.trim().toLowerCase();

    return records
      .filter((r) => {
        if (qName && !r.studentName?.toLowerCase().includes(qName)) return false;
        if (qReg && !r.registrationNumber?.toLowerCase().includes(qReg)) return false;
        if (subjectFilter !== 'ALL' && String(r.subjectId) !== subjectFilter) return false;
        if (resultFilter !== 'ALL' && r.result !== resultFilter) return false;
        return true;
      })
      .sort((a, b) => {
        let va = a[sortField];
        let vb = b[sortField];
        if (typeof va === 'number' || ['internalTest1', 'internalTest2', 'totalMarks', 'convertedMarks'].includes(sortField)) {
          va = Number(va ?? 0);
          vb = Number(vb ?? 0);
          return sortDir === 'asc' ? va - vb : vb - va;
        }
        va = String(va ?? '').toLowerCase();
        vb = String(vb ?? '').toLowerCase();
        if (va < vb) return sortDir === 'asc' ? -1 : 1;
        if (va > vb) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
  }, [records, searchName, searchReg, subjectFilter, resultFilter, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  return (
    <div className="card-panel overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 space-y-3 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {showStudentCols && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="Search by student name..."
                  className="input-field pl-9"
                />
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchReg}
                  onChange={(e) => setSearchReg(e.target.value)}
                  placeholder="Search by reg. number..."
                  className="input-field pl-9"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="input-field pl-9"
            >
              <option value="ALL">All Subjects</option>
              {subjectOptions.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.subjectCode} – {s.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="input-field"
            >
              <option value="ALL">All Results (Pass & Fail)</option>
              <option value="PASS">PASS Only</option>
              <option value="FAIL">FAIL Only</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-xs text-slate-500 font-medium">
            Showing <span className="font-bold text-slate-700">{filtered.length}</span> of {records.length} records
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSort('convertedMarks')}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort Marks ({sortField === 'convertedMarks' ? sortDir.toUpperCase() : 'Default'})
            </button>
            {onPrint && (
              <button type="button" onClick={onPrint} className="btn-secondary py-1.5 px-3 text-xs">
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
            )}
            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={downloadingPdf}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-navy-700 text-white text-xs uppercase tracking-wider">
            <tr>
              {showStudentCols && (
                <>
                  <th className="px-4 py-3.5 cursor-pointer" onClick={() => toggleSort('studentName')}>
                    Student Name
                  </th>
                  <th className="px-4 py-3.5 cursor-pointer" onClick={() => toggleSort('registrationNumber')}>
                    Reg. Number
                  </th>
                </>
              )}
              <th className="px-4 py-3.5">Subject Code</th>
              <th className="px-4 py-3.5">Subject Name</th>
              <th className="px-4 py-3.5 text-center cursor-pointer" onClick={() => toggleSort('internalTest1')}>
                IT1 /50
              </th>
              <th className="px-4 py-3.5 text-center cursor-pointer" onClick={() => toggleSort('internalTest2')}>
                IT2 /50
              </th>
              <th className="px-4 py-3.5 text-center cursor-pointer" onClick={() => toggleSort('totalMarks')}>
                Total /100
              </th>
              <th className="px-4 py-3.5 text-center cursor-pointer" onClick={() => toggleSort('convertedMarks')}>
                Converted /40
              </th>
              <th className="px-4 py-3.5 text-center">Grade</th>
              <th className="px-4 py-3.5 text-center">Result</th>
              {showActions && <th className="px-4 py-3.5 text-right no-print">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={showStudentCols ? (showActions ? 11 : 10) : showActions ? 9 : 8}
                  className="px-4 py-10 text-center text-slate-500"
                >
                  No marks records match your current search or filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-sky-50/40 transition-colors">
                  {showStudentCols && (
                    <>
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{row.studentName}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {row.registrationNumber}
                      </td>
                    </>
                  )}
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700 whitespace-nowrap">
                    {row.subjectCode}
                  </td>
                  <td className="px-4 py-3 text-slate-700 min-w-[180px]">{row.subjectName}</td>
                  <td className="px-4 py-3 text-center tabular-nums">
                    <span className={Number(row.internalTest1) < 30 ? 'text-red-600 font-semibold' : 'text-slate-700'}>
                      {Number(row.internalTest1).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">
                    <span className={Number(row.internalTest2) < 30 ? 'text-red-600 font-semibold' : 'text-slate-700'}>
                      {Number(row.internalTest2).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold tabular-nums text-slate-900">
                    {Number(row.totalMarks).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center font-bold tabular-nums text-navy-700">
                    {Number(row.convertedMarks).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <GradeBadge grade={row.grade} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ResultBadge result={row.result} />
                  </td>
                  {showActions && (
                    <td className="px-4 py-3 text-right whitespace-nowrap no-print">
                      <div className="inline-flex items-center gap-1.5">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(row)}
                            className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition-colors"
                            title="Edit marks"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(row)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete marks"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
