import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { useToast } from '../store/ToastContext';

export default function PremiumPage() {
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="min-h-screen bg-[#CFEFFF] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg animate-fade-in-up">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="mb-5 rounded-[1.75rem] bg-white p-3 shadow-card">
            <img
              src="/assets/find_my_seat_logo.png"
              alt="App Logo"
              className="h-16 w-16 object-contain"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Find My Seat Premium
          </h1>
          <p className="mt-2 max-w-sm text-sm text-brand-muted">
            Unlock advanced features for faster and smarter seat generation
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {[
            {
              title: 'Ad-Free Experience',
              desc: 'Focus on exam logistics without interruptions.',
            },
            {
              title: 'Advanced Seat Analytics',
              desc: 'Room occupancy breakdowns and department balance summaries.',
            },
          ].map((feature) => (
            <Card key={feature.title} padding="sm" className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-bg-tint text-brand-primary">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base font-bold text-brand-navy">{feature.title}</p>
                <p className="text-xs text-brand-subtext">{feature.desc}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="rounded-card-lg bg-brand-primary p-7 text-center text-white shadow-button mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Monthly Plan</span>
          </div>
          <p className="text-4xl font-extrabold tracking-tight">₹100 / Month</p>
          <p className="mt-1.5 text-sm text-white/90">Cancel anytime</p>
        </div>

        <Button
          size="lg"
          fullWidth
          onClick={() => {
            toast.info('Subscription checkout is not configured in the backend. Continuing to role selection.');
            navigate('/role-select');
          }}
        >
          Start Premium
        </Button>

        <button
          type="button"
          onClick={() => navigate('/role-select')}
          className="mt-4 block w-full py-2 text-center text-sm font-semibold text-brand-muted hover:text-brand-navy transition-colors"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
