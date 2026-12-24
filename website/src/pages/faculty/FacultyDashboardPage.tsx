import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  ArrowRight,
  LayoutGrid,
  ClipboardList,
  Grid3X3,
  FileSpreadsheet,
} from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, Select } from '../../components/ui';
import { useAuth } from '../../store/AuthContext';
import { useSeating } from '../../store/SeatingContext';
import { useToast } from '../../store/ToastContext';
import { attendanceService } from '../../services/attendanceService';
import { SESSIONS } from '../../utils/constants';
import { formatDateToDisplay } from '../../utils/helpers';
import type { FacultyUser } from '../../types';

export default function FacultyDashboardPage() {
  const { session } = useAuth();
  const { examDraft, setExamDraft, lastSeating } = useSeating();
  const toast = useToast();
  const navigate = useNavigate();

  const faculty = session?.user as FacultyUser;
  const [examDate, setExamDate] = useState(examDraft.examDate || '');
  const [examSession, setExamSession] = useState<'' | 'FN' | 'AN'>(examDraft.session || '');

  const absenteeRecords = attendanceService.getRecords();

  const handleAssignSeats = () => {
    if (!examDate) {
      toast.warning('Please select exam date');
      return;
    }
    if (!examSession) {
      toast.warning('Please select session');
      return;
    }
    setExamDraft({ examDate, session: examSession });
    navigate('/faculty/generate-seats');
  };

  return (
    <AppShell
      title={`Welcome, ${faculty?.full_name || 'Faculty'}`}
      subtitle={faculty?.email || 'Manage exam seating and invigilation'}
    >
      <div className="space-y-6 animate-fade-in-up">
        {/* Real-state summary strip (no hardcoded/dummy statistics) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card padding="sm" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
              <Grid3X3 className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-subtext">
                Latest Seating
              </p>
              <p className="truncate text-lg font-extrabold text-brand-navy">
                {lastSeating ? `${lastSeating.assignedCount} Assigned` : 'None yet'}
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-subtext">
                Department
              </p>
              <p className="truncate text-lg font-extrabold text-brand-navy">
                {faculty?.department || 'General'}
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-subtext">
                Saved Absentee Logs
              </p>
              <p className="truncate text-lg font-extrabold text-brand-navy">
                {absenteeRecords.length} {absenteeRecords.length === 1 ? 'Record' : 'Records'}
              </p>
            </div>
          </Card>
        </div>

        {/* Main dashboard grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Schedule Card — matches Faculty_page.xml "Select Exam Details" */}
          <Card padding="lg" className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Schedule
                </span>
                <h2 className="text-xl font-extrabold text-brand-navy">Select Exam Details</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="exam-date"
                  className="flex items-center gap-2 text-sm font-semibold text-brand-primary"
                >
                  <CalendarDays className="h-4 w-4" />
                  <span>Select Exam Date</span>
                </label>
                <input
                  id="exam-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-sky-200 bg-white px-4 text-sm font-medium text-brand-navy transition-colors hover:border-brand-primary/60 focus:border-brand-primary"
                />
                {examDate && (
                  <p className="text-xs text-brand-subtext">
                    Formatted for exam sheet: <span className="font-semibold text-brand-navy">{formatDateToDisplay(examDate)}</span>
                  </p>
                )}
              </div>

              <Select
                label="Select Session"
                placeholder="Choose session"
                value={examSession}
                onChange={(e) => setExamSession(e.target.value as '' | 'FN' | 'AN')}
                leftIcon={<Clock className="h-4 w-4" />}
                options={SESSIONS.map((s) => ({
                  value: s,
                  label: s === 'FN' ? 'FN — Forenoon (Morning)' : 'AN — Afternoon',
                }))}
              />

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handleAssignSeats}
                  rightIcon={<ArrowRight className="h-5 w-5" />}
                >
                  Assign Seats
                </Button>
                {lastSeating && (
                  <Link to="/faculty/view-seats" className="sm:w-auto w-full">
                    <Button size="lg" variant="outline" fullWidth className="whitespace-nowrap">
                      View Last Plan
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Card>

          {/* Invigilator & Absentee Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card hover padding="lg" className="flex flex-1 flex-col justify-between">
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
                  <LayoutGrid className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-extrabold text-brand-navy">Invigilator</h2>
                <p className="mt-1.5 text-sm text-brand-subtext">
                  Select an exam hall (201–408) to capture front &amp; back table photos and record attendance.
                </p>
              </div>
              <Link to="/faculty/invigilator" className="mt-5 block">
                <Button size="lg" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Select Room
                </Button>
              </Link>
            </Card>

            <Card hover padding="lg" className="flex flex-1 flex-col justify-between">
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-extrabold text-brand-navy">Absentee</h2>
                <p className="mt-1.5 text-sm text-brand-subtext">
                  Review saved room absentee records, check attached photos, or clear completed entries.
                </p>
              </div>
              <Link to="/faculty/absentees" className="mt-5 block">
                <Button
                  size="lg"
                  fullWidth
                  variant="secondary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  View Absentee
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
