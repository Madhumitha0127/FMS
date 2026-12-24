import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileSpreadsheet,
  Eye,
  Trash2,
  CalendarDays,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, Input, Modal, Select } from '../../components/ui';
import { useAuth } from '../../store/AuthContext';
import { useSeating } from '../../store/SeatingContext';
import { useToast } from '../../store/ToastContext';
import { seatingService } from '../../services/seatingService';
import { getApiErrorMessage } from '../../services/apiClient';
import { ROOM_NUMBER_REGEX, SESSIONS } from '../../utils/constants';
import { formatDateToDisplay } from '../../utils/helpers';
import type { FacultyUser } from '../../types';

export default function GenerateSeatsPage() {
  const { session } = useAuth();
  const { examDraft, setExamDraft, setLastSeating } = useSeating();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const faculty = session?.user as FacultyUser;

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreviewText, setCsvPreviewText] = useState('');
  const [previewRows, setPreviewRows] = useState<string[][]>([]);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [examDate, setExamDate] = useState(examDraft.examDate || '');
  const [examSession, setExamSession] = useState<'' | 'FN' | 'AN'>(examDraft.session || 'FN');
  const [roomNo, setRoomNo] = useState('');
  const [roomError, setRoomError] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusStep, setStatusStep] = useState('');

  const handleFileSelected = async (file: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type && !file.type.includes('csv')) {
      toast.error('Please select a valid .csv file');
      return;
    }

    setCsvFile(file);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      setCsvPreviewText(lines.slice(0, 1000).join('\n'));
      setPreviewRows(lines.slice(0, 6).map((line) => line.split(',').map((c) => c.trim())));
      toast.success(`Selected: ${file.name}`);
    } catch {
      toast.warning('Selected file, but could not generate local preview.');
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] || null;
    void handleFileSelected(file);
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    void handleFileSelected(file);
  };

  const handleGenerate = async () => {
    setRoomError('');
    if (!csvFile) {
      toast.warning('Please select a CSV file first');
      return;
    }
    const cleanRoom = roomNo.trim();
    if (!cleanRoom) {
      setRoomError('Enter room number(s), e.g., 201,202,203');
      return;
    }
    if (!ROOM_NUMBER_REGEX.test(cleanRoom)) {
      setRoomError('Room number must contain only numbers separated by commas (no spaces).');
      return;
    }
    if (!examDate) {
      toast.warning('Please select an exam date');
      return;
    }
    if (!examSession) {
      toast.warning('Please select a session (FN or AN)');
      return;
    }

    setExamDraft({ examDate, session: examSession });
    setLoading(true);
    setStatusStep('Uploading CSV file...');

    try {
      const displayDate = formatDateToDisplay(examDate);
      const uploadResp = await seatingService.uploadCsv({
        file: csvFile,
        teacherId: faculty?.id || 1,
        roomNo: cleanRoom,
        examDate: displayDate,
        session: examSession,
      });

      setStatusStep('Generating department-interleaved seating...');
      const seatingResp = await seatingService.generateSeating(uploadResp.upload_id, 8);

      const assignments = seatingResp.assignments || [];
      if (assignments.length === 0) {
        throw new Error('No seating data returned by generator.');
      }

      setLastSeating({
        uploadId: uploadResp.upload_id,
        examDate: displayDate,
        session: examSession,
        roomInput: cleanRoom,
        fileName: csvFile.name,
        studentsCount: seatingResp.students_count ?? 0,
        seatsAvailable: seatingResp.seats_available ?? 0,
        assignedCount: seatingResp.assigned_count ?? 0,
        departments: seatingResp.departments || [],
        assigned: seatingResp.assigned || [],
        assignments,
        generatedAt: new Date().toISOString(),
      });

      toast.success(`Seating generated for ${seatingResp.assigned_count ?? 0} students!`);
      navigate('/faculty/view-seats');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Seating generation failed'));
    } finally {
      setLoading(false);
      setStatusStep('');
    }
  };

  return (
    <AppShell
      title="Generate Exam Seating"
      subtitle="Upload a student CSV and allocate seats evenly across rooms"
    >
      <div className="mx-auto max-w-3xl space-y-6 animate-fade-in-up">
        {/* Upload CSV Card */}
        <Card padding="lg">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-brand-navy">Upload CSV Seating Data</h2>
              <p className="text-xs text-brand-subtext">
                Include columns such as roll number and subject code. Header row is auto-detected.
              </p>
            </div>
            {csvFile && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Eye className="h-4 w-4" />}
                  onClick={() => setPreviewModalOpen(true)}
                >
                  Preview
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setCsvFile(null);
                    setPreviewRows([]);
                    setCsvPreviewText('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 transition"
                  aria-label="Remove selected CSV"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={onInputChange}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? 'border-brand-primary bg-brand-bg-tint scale-[1.01]'
                : csvFile
                ? 'border-emerald-300 bg-emerald-50/40'
                : 'border-brand-secondary bg-brand-bg-surface/70 hover:border-brand-primary hover:bg-brand-bg-tint/40'
            }`}
          >
            {csvFile ? (
              <>
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <p className="text-base font-bold text-brand-navy">{csvFile.name}</p>
                <p className="mt-1 text-xs text-brand-subtext">
                  {(csvFile.size / 1024).toFixed(1)} KB &bull; Click to change file
                </p>
              </>
            ) : (
              <>
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm">
                  <UploadCloud className="h-7 w-7" />
                </div>
                <p className="text-sm font-bold text-brand-navy">
                  Drag &amp; Drop CSV file here
                </p>
                <p className="mt-1 text-xs text-brand-subtext">or click to browse from your computer</p>
              </>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-sm font-bold text-brand-primary hover:text-brand-primary-dark"
            >
              {csvFile ? 'Change File' : 'Browse Files'}
            </button>
            {csvFile && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Ready to upload
              </span>
            )}
          </div>

          {/* Inline quick preview table */}
          {previewRows.length > 0 && (
            <div className="mt-5 overflow-x-auto rounded-xl border border-sky-100 bg-brand-bg-surface/60">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-sky-100">
                  {previewRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx === 0 ? 'bg-brand-bg-tint font-bold text-brand-navy' : 'text-brand-slate'}
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="whitespace-nowrap px-3 py-2">
                          {cell || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Exam Metadata & Rooms Card */}
        <Card padding="lg" className="space-y-5">
          <h2 className="text-lg font-extrabold text-brand-navy">Room &amp; Schedule Details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="gen-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-brand-slate"
              >
                <CalendarDays className="h-4 w-4 text-brand-primary" />
                <span>Exam Date</span>
              </label>
              <input
                id="gen-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="h-12 w-full rounded-xl border border-sky-200 bg-white px-4 text-sm text-brand-navy hover:border-brand-primary/60 focus:border-brand-primary"
              />
            </div>

            <Select
              label="Session"
              value={examSession}
              onChange={(e) => setExamSession(e.target.value as 'FN' | 'AN')}
              leftIcon={<Clock className="h-4 w-4" />}
              options={SESSIONS.map((s) => ({
                value: s,
                label: s === 'FN' ? 'FN (Morning)' : 'AN (Afternoon)',
              }))}
            />
          </div>

          <Input
            label="Enter Room No"
            placeholder="e.g., 201,202,203"
            value={roomNo}
            onChange={(e) => {
              // Restrict characters just like Android digits="0123456789,"
              setRoomNo(e.target.value.replace(/[^0-9,]/g, ''));
              if (roomError) setRoomError('');
            }}
            error={roomError}
            hint="Numbers only, separated by commas (no spaces). Each room supports 4 tables × 20 seats (80 seats/room)."
          />

          <div className="flex items-start gap-2.5 rounded-xl bg-brand-bg-surface p-3.5 text-xs text-brand-muted border border-sky-100">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-brand-primary" />
            <span>
              Uploading as <strong className="text-brand-navy">{faculty?.full_name}</strong> (ID #{faculty?.id}).
              Seats are generated directly via your existing <code className="font-mono">upload_csv.php</code> and{' '}
              <code className="font-mono">seating_generator.php</code> endpoints.
            </span>
          </div>

          <Button
            size="lg"
            fullWidth
            loading={loading}
            onClick={handleGenerate}
            leftIcon={<Sparkles className="h-5 w-5" />}
          >
            {loading && statusStep ? statusStep : 'Generate Seats'}
          </Button>
        </Card>
      </div>

      <Modal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title={csvFile?.name || 'CSV Content'}
        subtitle="Showing up to the first 1,000 lines"
        maxWidth="3xl"
      >
        <pre className="max-h-[60vh] overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-sky-100 font-mono leading-relaxed scrollbar-thin">
          {csvPreviewText || 'Empty file'}
        </pre>
      </Modal>
    </AppShell>
  );
}
