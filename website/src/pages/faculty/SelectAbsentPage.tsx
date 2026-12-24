import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, Input, Modal } from '../../components/ui';
import { attendanceService } from '../../services/attendanceService';
import { useToast } from '../../store/ToastContext';

interface AttendanceNavState {
  room: string;
  examDate: string;
  session: string;
  frontImage?: string;
  backImage?: string;
  frontCount: number;
  backCount: number;
  totalAssigned: number;
  presentCount: number;
  absentCount: number;
  uploadedToServer?: boolean;
}

export default function SelectAbsentPage() {
  const { roomNo = '201' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const state = (location.state as AttendanceNavState | null) || null;
  const maxCount = state?.absentCount ?? 0;

  const [rolls, setRolls] = useState<string[]>(() => Array(maxCount).fill(''));
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!state) {
    return (
      <AppShell title="Mark Absent Students" subtitle={`Room ${roomNo}`}>
        <Card padding="lg" className="mx-auto max-w-lg text-center space-y-4">
          <p className="text-sm text-brand-subtext">
            Please start from the Room Attendance page to upload photos and confirm the absent count first.
          </p>
          <Button onClick={() => navigate(`/faculty/attendance/${roomNo}`)}>
            Go to Room {roomNo} Attendance
          </Button>
        </Card>
      </AppShell>
    );
  }

  const filledRolls = rolls.map((r) => r.trim()).filter(Boolean);

  const handleConfirmClick = () => {
    if (filledRolls.length !== maxCount) {
      toast.warning(`Please enter all ${maxCount} absent roll numbers`);
      return;
    }
    setConfirmOpen(true);
  };

  const handleSaveRecord = () => {
    attendanceService.saveRecord({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      room: state.room,
      examDate: state.examDate,
      session: state.session,
      frontImage: state.frontImage,
      backImage: state.backImage,
      frontCount: state.frontCount,
      backCount: state.backCount,
      totalAssigned: state.totalAssigned,
      presentCount: state.presentCount,
      absentCount: state.absentCount,
      absentRollNumbers: filledRolls,
      createdAt: new Date().toISOString(),
      uploadedToServer: state.uploadedToServer,
    });
    setConfirmOpen(false);
    toast.success('Absentee details saved');
    navigate('/faculty/absentees', { replace: true });
  };

  return (
    <AppShell
      title={`Mark Absentees — Room ${state.room}`}
      subtitle={`${state.examDate} • ${state.session} • ${maxCount} absent seat(s)`}
    >
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
        <Card padding="lg" className="space-y-5">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-medium text-amber-900">
            * You can only mark <strong>{maxCount}</strong> absent seat{maxCount === 1 ? '' : 's'}.
          </div>

          {maxCount === 0 ? (
            <div className="rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
              <p className="font-bold">Full Attendance!</p>
              <p className="text-xs mt-1">All assigned students are marked present.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {rolls.map((val, idx) => (
                <Input
                  key={idx}
                  label={`Absentee ${idx + 1}`}
                  placeholder="Enter roll number"
                  value={val}
                  onChange={(e) => {
                    const copy = [...rolls];
                    copy[idx] = e.target.value;
                    setRolls(copy);
                  }}
                />
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Back
            </Button>
            <Button
              fullWidth
              onClick={handleConfirmClick}
              leftIcon={<ClipboardCheck className="h-4 w-4" />}
            >
              Confirm Attendance
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Attendance Recorded"
        subtitle="Review before saving to Absentee List"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-brand-bg-surface p-3 text-center text-xs">
            <div>
              <span className="text-brand-subtext block">Room</span>
              <span className="font-bold text-brand-navy">{state.room}</span>
            </div>
            <div>
              <span className="text-brand-subtext block">Exam Date</span>
              <span className="font-bold text-brand-navy">{state.examDate}</span>
            </div>
            <div>
              <span className="text-brand-subtext block">Session</span>
              <span className="font-bold text-brand-navy">{state.session}</span>
            </div>
          </div>

          {(state.frontImage || state.backImage) && (
            <div className="grid grid-cols-2 gap-3">
              {state.frontImage && (
                <img
                  src={state.frontImage}
                  alt="Front tables"
                  className="h-32 w-full rounded-xl object-cover border border-sky-100"
                />
              )}
              {state.backImage && (
                <img
                  src={state.backImage}
                  alt="Back tables"
                  className="h-32 w-full rounded-xl object-cover border border-sky-100"
                />
              )}
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-subtext mb-1.5">
              Absent Roll Numbers ({filledRolls.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {filledRolls.length > 0 ? (
                filledRolls.map((r, i) => (
                  <span
                    key={`${r}-${i}`}
                    className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-700"
                  >
                    {r}
                  </span>
                ))
              ) : (
                <span className="text-sm text-emerald-700 font-medium">None — Full attendance</span>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate(`/faculty/attendance/${state.room}`)}
            >
              Back to Attendance
            </Button>
            <Button fullWidth onClick={handleSaveRecord}>
              Save Record
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
