import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  Upload,
  ArrowLeft,
  Info,
  Users,
  CloudUpload,
} from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, Input, Modal, Select } from '../../components/ui';
import { useAuth } from '../../store/AuthContext';
import { useSeating } from '../../store/SeatingContext';
import { useToast } from '../../store/ToastContext';
import { attendanceService } from '../../services/attendanceService';
import { getApiErrorMessage } from '../../services/apiClient';
import { DEFAULT_TOTAL_ASSIGNED, SESSIONS } from '../../utils/constants';
import { formatDateToDisplay, readFileAsDataUrl } from '../../utils/helpers';
import type { FacultyUser } from '../../types';

export default function AttendancePage() {
  const { roomNo = '201' } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { examDraft } = useSeating();
  const toast = useToast();

  const faculty = session?.user as FacultyUser;

  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  const [examDate, setExamDate] = useState(examDraft.examDate || '');
  const [examSession, setExamSession] = useState<'FN' | 'AN'>(examDraft.session || 'FN');

  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');

  const [countModalOpen, setCountModalOpen] = useState(false);
  const [totalAssigned, setTotalAssigned] = useState(DEFAULT_TOTAL_ASSIGNED);
  const [frontCount, setFrontCount] = useState(14);
  const [backCount, setBackCount] = useState(14);
  const [uploading, setUploading] = useState(false);
  const [uploadedToServer, setUploadedToServer] = useState(false);

  const totalPresent = Math.max(0, frontCount + backCount);
  const absentCount = Math.max(0, totalAssigned - totalPresent);

  const ensureDateAndSession = () => {
    if (!examDate || !examSession) {
      toast.warning('Please select Date and Session first');
      return false;
    }
    return true;
  };

  const handlePickImage = async (side: 'front' | 'back', file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    try {
      const url = await readFileAsDataUrl(file);
      if (side === 'front') {
        setFrontFile(file);
        setFrontPreview(url);
      } else {
        setBackFile(file);
        setBackPreview(url);
      }
      setUploadedToServer(false);
    } catch {
      toast.error('Failed to read selected image');
    }
  };

  const handleUploadPhotosToServer = async () => {
    if (!ensureDateAndSession()) return;
    if (!frontFile || !backFile) {
      toast.warning('Please upload both front and back images first');
      return;
    }
    setUploading(true);
    try {
      await attendanceService.uploadAttendanceImages({
        facultyId: faculty?.id || 1,
        roomNumber: roomNo,
        examDate: formatDateToDisplay(examDate),
        session: examSession,
        frontFile,
        backFile,
      });
      setUploadedToServer(true);
      toast.success('Attendance photos saved to server');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to upload photos'));
    } finally {
      setUploading(false);
    }
  };

  const handleOpenConfirm = () => {
    if (!ensureDateAndSession()) return;
    if (!frontPreview || !backPreview) {
      toast.warning('Please upload both images before proceeding');
      return;
    }
    setCountModalOpen(true);
  };

  const handleContinueToAbsentees = () => {
    setCountModalOpen(false);
    navigate(`/faculty/attendance/${roomNo}/absentees`, {
      state: {
        room: roomNo,
        examDate: formatDateToDisplay(examDate),
        session: examSession,
        frontImage: frontPreview,
        backImage: backPreview,
        frontCount,
        backCount,
        totalAssigned,
        presentCount: totalPresent,
        absentCount,
        uploadedToServer,
      },
    });
  };

  return (
    <AppShell
      title={`Room ${roomNo} — Attendance`}
      subtitle="Upload front and back hall photographs and record student count"
    >
      <div className="mx-auto max-w-4xl space-y-6 animate-fade-in-up">
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-white/90 p-4 text-sm text-brand-slate shadow-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
          <div className="space-y-0.5">
            <p className="font-bold text-brand-navy">Browser Attendance Counting Mode</p>
            <p className="text-xs text-brand-subtext leading-relaxed">
              The Android app runs an on-device YOLOv8s TensorFlow Lite model (<code>yolov8s_float16.tflite</code>, 22.5 MB)
              for automatic person counting. On the web, you can preview both hall photos, optionally sync them to{' '}
              <code>upload_attendance_images.php</code>, and enter/confirm the exact headcount before marking absentees.
            </p>
          </div>
        </div>

        <Card padding="lg" className="space-y-6">
          {/* Date & Session */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="att-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-brand-slate"
              >
                <CalendarDays className="h-4 w-4 text-brand-primary" />
                <span>Exam Date</span>
              </label>
              <input
                id="att-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="h-12 w-full rounded-xl border border-sky-200 bg-white px-4 text-sm text-brand-navy"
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

          {/* Photo upload boxes */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
              {
                side: 'front' as const,
                label: 'First Two Tables (Front View)',
                preview: frontPreview,
                ref: frontRef,
              },
              {
                side: 'back' as const,
                label: 'Last Two Tables (Back View)',
                preview: backPreview,
                ref: backRef,
              },
            ].map((slot) => (
              <div key={slot.side} className="space-y-3">
                <p className="text-sm font-bold text-brand-navy">{slot.label}</p>
                <input
                  ref={slot.ref}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handlePickImage(slot.side, e.target.files?.[0] || null)}
                />
                <div
                  onClick={() => {
                    if (ensureDateAndSession()) slot.ref.current?.click();
                  }}
                  className="group relative flex h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-brand-secondary bg-brand-bg-surface/70 transition hover:border-brand-primary"
                >
                  {slot.preview ? (
                    <img
                      src={slot.preview}
                      alt={slot.label}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-center p-4">
                      <Upload className="mb-2 h-8 w-8 text-brand-secondary group-hover:text-brand-primary transition" />
                      <p className="text-xs font-semibold text-brand-subtext">No image uploaded</p>
                    </div>
                  )}
                </div>
                <div className="flex justify-center">
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<Upload className="h-4 w-4" />}
                    onClick={() => {
                      if (ensureDateAndSession()) slot.ref.current?.click();
                    }}
                  >
                    {slot.preview ? 'Change Photo' : 'Upload'}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              variant="outline"
              onClick={() => navigate('/faculty/invigilator')}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              className="sm:w-auto"
            >
              Back
            </Button>
            <Button
              variant="secondary"
              loading={uploading}
              onClick={handleUploadPhotosToServer}
              leftIcon={<CloudUpload className="h-4 w-4" />}
              className="sm:flex-1"
            >
              {uploadedToServer ? 'Uploaded to Server' : 'Upload Photos to Server'}
            </Button>
            <Button
              onClick={handleOpenConfirm}
              leftIcon={<Users className="h-4 w-4" />}
              className="sm:flex-1"
            >
              Confirm Count &amp; Continue
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirm Student Count Modal (mirrors DialogStudentCountActivity) */}
      <Modal
        open={countModalOpen}
        onClose={() => setCountModalOpen(false)}
        title="Confirm Student Count"
        subtitle={`Room ${roomNo} • ${formatDateToDisplay(examDate)} • ${examSession}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Total Assigned"
              type="number"
              min={0}
              value={String(totalAssigned)}
              onChange={(e) => setTotalAssigned(Math.max(0, Number(e.target.value) || 0))}
            />
            <Input
              label="Front Present"
              type="number"
              min={0}
              value={String(frontCount)}
              onChange={(e) => setFrontCount(Math.max(0, Number(e.target.value) || 0))}
            />
            <Input
              label="Back Present"
              type="number"
              min={0}
              value={String(backCount)}
              onChange={(e) => setBackCount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-brand-bg-surface p-4 text-center">
            <div>
              <p className="text-[11px] font-bold uppercase text-brand-subtext">Assigned</p>
              <p className="text-2xl font-extrabold text-brand-navy">{totalAssigned}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-emerald-700">Present</p>
              <p className="text-2xl font-extrabold text-emerald-600">{totalPresent}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-rose-700">Absent</p>
              <p className="text-2xl font-extrabold text-rose-600">{absentCount}</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" fullWidth onClick={() => setCountModalOpen(false)}>
              Back
            </Button>
            <Button fullWidth onClick={handleContinueToAbsentees}>
              Continue
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
