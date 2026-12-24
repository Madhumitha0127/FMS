import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, LayoutGrid, Search } from 'lucide-react';
import { Button } from '../components/ui';
import { useAuth } from '../store/AuthContext';

export default function SplashPage() {
  const { session } = useAuth();
  if (session) {
    return (
      <Navigate
        to={session.role === 'faculty' ? '/faculty/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen bg-splash-gradient flex flex-col justify-between p-6 sm:p-10">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/find_my_seat_logo.png"
            alt="FIND MY SEAT"
            className="h-10 w-10 rounded-xl bg-white p-1 object-contain shadow-sm"
          />
          <span className="text-base font-extrabold tracking-tight text-brand-navy">
            FIND MY SEAT
          </span>
        </div>
        <Link
          to="/role-select"
          className="rounded-xl bg-white/80 px-4 py-2 text-sm font-semibold text-brand-navy shadow-sm backdrop-blur hover:bg-white transition"
        >
          Sign In
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-12 text-center animate-fade-in-up">
        <div className="mb-7 rounded-[2rem] bg-white p-5 shadow-card ring-1 ring-white/80">
          <img
            src="/assets/find_my_seat_logo.png"
            alt="Find My Seat Logo"
            className="h-28 w-28 sm:h-36 sm:w-36 object-contain"
          />
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-brand-slate sm:text-5xl lg:text-6xl">
          FIND MY SEAT
        </h1>
        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-muted sm:text-base">
          Your seat, just a click away!
        </p>
        <p className="mt-5 max-w-xl text-sm text-brand-slate/80 leading-relaxed sm:text-base">
          Smart exam hall seating allocation, printable room charts, invigilator attendance
          tracking, and instant seat lookup — synced live with your Android app.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link to="/premium" className="w-full sm:w-auto">
            <Button size="lg" fullWidth rightIcon={<ArrowRight className="h-5 w-5" />}>
              Start
            </Button>
          </Link>
          <Link to="/role-select" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" fullWidth className="bg-white/90">
              Choose Role Directly
            </Button>
          </Link>
        </div>

        <div className="mt-14 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: <LayoutGrid className="h-5 w-5 text-brand-primary" />,
              title: 'Auto Seating',
              desc: 'Interleaved dept-wise placement across rooms & tables.',
            },
            {
              icon: <Search className="h-5 w-5 text-brand-primary" />,
              title: 'Instant Lookup',
              desc: 'Students find room, table, and seat by roll number.',
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-brand-primary" />,
              title: 'Shared Database',
              desc: 'Real-time sync with existing PHP APIs & MySQL.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/80 bg-white/75 p-4 text-left shadow-sm backdrop-blur-sm"
            >
              <div className="mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-bg-tint">
                {item.icon}
              </div>
              <h2 className="text-sm font-bold text-brand-navy">{item.title}</h2>
              <p className="mt-1 text-xs text-brand-subtext leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center text-xs text-brand-muted/80">
        FIND MY SEAT &copy; {new Date().getFullYear()} &bull; Cross-Platform Exam Management
      </footer>
    </div>
  );
}
