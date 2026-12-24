import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  backTo?: string;
  backLabel?: string;
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  badge,
  backTo = '/role-select',
  backLabel = 'Back to role selection',
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-auth-gradient flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 rounded-card-lg bg-white shadow-card overflow-hidden border border-white/80 animate-fade-in-up">
        {/* Left brand panel (desktop) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#4BB4E6] via-[#5CBBE8] to-[#8FBFD6] p-10 text-white">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/assets/find_my_seat_logo.png"
              alt="FIND MY SEAT"
              className="h-12 w-12 rounded-2xl bg-white p-1.5 object-contain shadow-md"
            />
            <div>
              <p className="text-lg font-extrabold tracking-tight">FIND MY SEAT</p>
              <p className="text-xs font-medium text-white/85">Exam Seating &amp; Attendance</p>
            </div>
          </Link>

          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold leading-tight">
              Your seat, just a click away.
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Manage exam hall allocations, generate conflict-free seating charts, track room
              attendance, and let students locate their seat instantly using the shared MySQL
              database.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/80">
            <span className="h-2 w-2 rounded-full bg-white/90" />
            <span>Synced with FIND MY SEAT Android App</span>
          </div>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <Link
              to={backTo}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors mb-5"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{backLabel}</span>
            </Link>

            <div className="flex items-center gap-3 lg:hidden mb-4">
              <img
                src="/assets/find_my_seat_logo.png"
                alt="FIND MY SEAT"
                className="h-10 w-10 rounded-xl bg-brand-bg-tint p-1 object-contain"
              />
              <span className="text-base font-extrabold text-brand-navy">FIND MY SEAT</span>
            </div>

            {badge && (
              <span className="inline-flex items-center rounded-full bg-brand-bg-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-primary-dark mb-3">
                {badge}
              </span>
            )}
            <h1 className="text-2xl font-extrabold text-brand-navy sm:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm text-brand-subtext">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
