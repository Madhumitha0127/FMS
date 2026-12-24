import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Armchair,
  BookOpen,
  Hash,
  Share2,
  Printer,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, EmptyState, Skeleton } from '../../components/ui';
import { seatingService } from '../../services/seatingService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import type { StudentSeatResult, StudentUser } from '../../types';

export default function StudentResultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { session } = useAuth();
  const toast = useToast();

  const student = session?.user as StudentUser;
  const rollQuery = (searchParams.get('roll') || student?.roll_no || '').trim();

  const [inputRoll, setInputRoll] = useState(rollQuery);
  const [loading, setLoading] = useState(false);
  const [seat, setSeat] = useState<StudentSeatResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setInputRoll(rollQuery);
    if (!rollQuery) {
      setSeat(null);
      setErrorMsg('');
      return;
    }

    let active = true;
    async function fetchSeat() {
      setLoading(true);
      setErrorMsg('');
      try {
        const result = await seatingService.studentSearchSeat(rollQuery);
        if (!active) return;
        setSeat(result);
      } catch (err) {
        if (!active) return;
        setSeat(null);
        setErrorMsg(getApiErrorMessage(err, `Seat not found for roll number: ${rollQuery}`));
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchSeat();
    return () => {
      active = false;
    };
  }, [rollQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = inputRoll.trim();
    if (!cleaned) {
      toast.warning('Please enter a roll number');
      return;
    }
    setSearchParams({ roll: cleaned });
  };

  const handleShare = async () => {
    if (!seat) return;
    const text = `FIND MY SEAT\nRoll Number: ${seat.roll_no}\nRoom: ${seat.room_no}\nSeat No: ${seat.seat_no}\nSubject: ${seat.subject_code || 'N/A'}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My Exam Seat', text });
      } else {
        await navigator.clipboard.writeText(text);
        toast.success('Seat details copied to clipboard!');
      }
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <AppShell title="Your Seat Assignment" subtitle="Live lookup from the shared MySQL database">
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
        <Card padding="md" className="no-print">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary" />
              <input
                type="text"
                value={inputRoll}
                onChange={(e) => setInputRoll(e.target.value)}
                placeholder="Search roll number..."
                className="h-11 w-full rounded-xl border border-sky-200 bg-brand-bg-surface/60 pl-11 pr-4 text-sm font-semibold text-brand-navy focus:border-brand-primary focus:bg-white"
              />
            </div>
            <Button type="submit" loading={loading}>
              Search
            </Button>
          </form>
        </Card>

        {loading && (
          <Card padding="lg" className="space-y-4">
            <Skeleton className="h-7 w-48" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </Card>
        )}

        {!loading && errorMsg && (
          <EmptyState
            icon={<AlertCircle className="h-7 w-7 text-rose-500" />}
            title="Seat Not Found"
            description={errorMsg}
            action={
              <Link to="/student/dashboard">
                <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back to Search
                </Button>
              </Link>
            }
          />
        )}

        {!loading && seat && (
          <Card padding="none" className="overflow-hidden border-2 border-brand-primary/25">
            <div className="bg-gradient-to-r from-brand-primary to-sky-400 px-6 py-5 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-white/85">
                Exam Admit Seat Card
              </p>
              <h2 className="mt-1 text-2xl font-extrabold">Roll No: {seat.roll_no}</h2>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-brand-bg-surface p-4 border border-sky-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
                    <Hash className="h-4 w-4" />
                    <span>Roll Number</span>
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-brand-navy">{seat.roll_no}</p>
                </div>

                <div className="rounded-2xl bg-brand-bg-surface p-4 border border-sky-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
                    <MapPin className="h-4 w-4" />
                    <span>Room</span>
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-brand-navy">{seat.room_no}</p>
                </div>

                <div className="rounded-2xl bg-brand-bg-surface p-4 border border-sky-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
                    <Armchair className="h-4 w-4" />
                    <span>Seat No</span>
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-brand-navy">{seat.seat_no}</p>
                </div>

                <div className="rounded-2xl bg-brand-bg-surface p-4 border border-sky-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
                    <BookOpen className="h-4 w-4" />
                    <span>Subject Code</span>
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-brand-navy">
                    {seat.subject_code || '—'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row no-print">
                <Button
                  fullWidth
                  variant="primary"
                  onClick={() => window.print()}
                  leftIcon={<Printer className="h-4 w-4" />}
                >
                  Download / Print
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => void handleShare()}
                  leftIcon={<Share2 className="h-4 w-4" />}
                >
                  Share
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className="no-print">
          <Link to="/student/dashboard">
            <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Student Home
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
