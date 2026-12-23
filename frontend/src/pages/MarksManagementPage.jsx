import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ResultTable from '../components/marks/ResultTable';
import { marksService } from '../services/marksService';
import { subjectService } from '../services/subjectService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function MarksManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [marks, setMarks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [mData, sData] = await Promise.all([
        marksService.getAll(),
        subjectService.getAll(user?.role === 'TEACHER'),
      ]);
      setMarks(mData);
      setSubjects(sData);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load marks records'));
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleEdit = (record) => {
    navigate(`/marks/entry?markId=${record.id}`);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await marksService.remove(deleteTarget.id);
      toast.success('Marks record deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete marks record'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout title="Marks Management">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Search, filter, sort, edit, or remove student internal test marks records.
          </p>
          <Link to="/marks/entry" className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            Enter New Marks
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading marks records..." />
        ) : (
          <ResultTable
            records={marks}
            subjects={subjects}
            showActions={true}
            showStudentCols={true}
            onEdit={handleEdit}
            onDelete={setDeleteTarget}
            onPrint={() => window.print()}
          />
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Marks Record"
        message={`Remove marks for ${deleteTarget?.studentName} in ${deleteTarget?.subjectCode} – ${deleteTarget?.subjectName}?`}
      />
    </AppLayout>
  );
}
