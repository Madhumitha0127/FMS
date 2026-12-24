import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Trash2, CalendarDays, DoorOpen, Plus } from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, EmptyState, Modal } from '../../components/ui';
import { attendanceService } from '../../services/attendanceService';
import { useToast } from '../../store/ToastContext';
import { formatDateTime } from '../../utils/helpers';
import type { AbsenteeRecord } from '../../types';

export default function AbsenteeListPage() {
  const toast = useToast();
  const [records, setRecords] = useState<AbsenteeRecord[]>(() => attendanceService.getRecords());
  const [clearModalOpen, setClearModalOpen] = useState(false);

  const handleDeleteOne = (id: string) => {
    setRecords(attendanceService.deleteRecord(id));
    toast.success('Record removed');
  };

  const handleClearAll = () => {
    attendanceService.clearAll();
    setRecords([]);
    setClearModalOpen(false);
    toast.success('All absentee records cleared');
  };

  return (
    <AppShell
      title="Absentee List"
      subtitle="Locally saved room attendance records (mirrors Android AbsenteePrefs)"
    >
      <div className="space-y-5 animate-fade-in-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-brand-subtext">
            {records.length} {records.length === 1 ? 'record' : 'records'} stored on this browser
          </p>
          <div className="flex gap-2.5">
            <Link to="/faculty/invigilator">
              <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                Record Room
              </Button>
            </Link>
            {records.length > 0 && (
              <Button
                size="sm"
                variant="danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setClearModalOpen(true)}
              >
                Clear All
              </Button>
            )}
          </div>
        </div>

        {records.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-7 w-7" />}
            title="No absentee records saved"
            description="Select an invigilator room to capture table photos, confirm attendance, and save absentee roll numbers."
            action={
              <Link to="/faculty/invigilator">
                <Button>Select Room</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {records.map((rec) => (
              <Card key={rec.id} padding="md" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-brand-primary px-2.5 py-1 text-xs font-bold text-white">
                        <DoorOpen className="h-3.5 w-3.5" />
                        Room {rec.room}
                      </span>
                      <span className="rounded-xl bg-brand-bg-tint px-2.5 py-1 text-xs font-bold text-brand-primary-dark">
                        {rec.session}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-brand-subtext">
                      <CalendarDays className="h-3.5 w-3.5 text-brand-primary" />
                      {rec.examDate} &bull; Saved {formatDateTime(rec.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteOne(rec.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                    aria-label="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {(rec.frontImage || rec.backImage) && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {rec.frontImage && (
                      <img
                        src={rec.frontImage}
                        alt="Front view"
                        className="h-24 w-full rounded-xl object-cover border border-sky-100"
                      />
                    )}
                    {rec.backImage && (
                      <img
                        src={rec.backImage}
                        alt="Back view"
                        className="h-24 w-full rounded-xl object-cover border border-sky-100"
                      />
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-brand-bg-surface p-2.5 text-center text-xs">
                  <div>
                    <span className="block text-brand-subtext">Assigned</span>
                    <span className="font-extrabold text-brand-navy">{rec.totalAssigned}</span>
                  </div>
                  <div>
                    <span className="block text-emerald-700">Present</span>
                    <span className="font-extrabold text-emerald-600">{rec.presentCount}</span>
                  </div>
                  <div>
                    <span className="block text-rose-700">Absent</span>
                    <span className="font-extrabold text-rose-600">{rec.absentCount}</span>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-subtext mb-1.5">
                    Absent Students
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.absentRollNumbers.length > 0 ? (
                      rec.absentRollNumbers.map((roll, idx) => (
                        <span
                          key={`${roll}-${idx}`}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700"
                        >
                          {roll}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs font-medium text-emerald-700">None</span>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Clear All Absentee Records?"
        maxWidth="sm"
      >
        <p className="text-sm text-brand-subtext">
          This removes all locally saved absentee logs from this browser. This action cannot be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" fullWidth onClick={() => setClearModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={handleClearAll}>
            Clear All
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}
