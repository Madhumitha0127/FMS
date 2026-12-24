import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Info, Sparkles, ArrowRight } from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import type { StudentUser } from '../../types';

export default function StudentSearchPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const student = session?.user as StudentUser;
  const [rollInput, setRollInput] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const roll = rollInput.trim();
    if (!roll) {
      toast.warning('Please enter register/roll number');
      return;
    }
    navigate(`/student/result?roll=${encodeURIComponent(roll)}`);
  };

  return (
    <AppShell title="Welcome 👋" subtitle={student?.email || 'Search for your exam seat'}>
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
        {/* Search Card — matches activity_student_search.xml */}
        <Card padding="lg">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-brand-navy">Search Your Seat</h2>
              <p className="mt-1 text-sm text-brand-subtext">Enter your roll number to find your allocated room &amp; seat.</p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
              <Search className="h-6 w-6" />
            </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary" />
                <input
                  type="text"
                  placeholder="Enter Roll Number (e.g., 252401001)"
                  value={rollInput}
                  onChange={(e) => setRollInput(e.target.value)}
                  className="h-12 w-full rounded-xl border border-sky-200 bg-brand-bg-surface/60 pl-12 pr-4 text-sm font-semibold text-brand-navy placeholder:text-slate-400 focus:border-brand-primary focus:bg-white transition"
                />
              </div>
              <Button type="submit" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Find Seat
              </Button>
            </div>

            {student?.roll_no && (
              <button
                type="button"
                onClick={() => navigate(`/student/result?roll=${encodeURIComponent(student.roll_no)}`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-bg-tint px-3 py-1.5 text-xs font-bold text-brand-primary-dark hover:bg-sky-200/70 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Check my seat ({student.roll_no})
              </button>
            )}
          </form>
        </Card>

        {/* Instructions Card — matches strings.xml instruction_1..3 */}
        <Card padding="lg">
          <div className="mb-3 flex items-center gap-2">
            <Info className="h-5 w-5 text-brand-primary" />
            <h2 className="text-base font-extrabold text-brand-navy">Instructions</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-brand-slate">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" />
              <span>Enter your roll number to find your seat</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" />
              <span>Arrive 15 minutes before exam time</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" />
              <span>Bring your ID and admit card</span>
            </li>
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
