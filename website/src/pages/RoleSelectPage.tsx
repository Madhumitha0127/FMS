import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Card } from '../components/ui';

export default function RoleSelectPage() {
  return (
    <div className="min-h-screen bg-auth-gradient flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl animate-fade-in-up">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="text-center mb-9">
          <img
            src="/assets/find_my_seat_logo.png"
            alt="FIND MY SEAT"
            className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-white p-2 object-contain shadow-sm"
          />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-slate">
            Select Your Role
          </h1>
          <p className="mt-1.5 text-sm text-brand-subtext">
            Choose how you want to proceed
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link to="/faculty/login" className="group focus:outline-none">
            <Card
              hover
              padding="lg"
              className="flex h-full flex-col items-center text-center border-2 border-transparent group-hover:border-brand-primary/50"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-bg-tint p-3 transition-transform group-hover:scale-105">
                <img
                  src="/assets/teacher_icon.png"
                  alt="Faculty"
                  className="h-full w-full object-contain"
                />
              </div>
              <h2 className="text-xl font-extrabold text-brand-slate">Faculty</h2>
              <p className="mt-1.5 text-sm text-brand-subtext">
                Upload seating data, manage rooms &amp; attendance
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-brand-primary group-hover:translate-x-0.5 transition-transform">
                Continue as Faculty <ChevronRight className="h-4 w-4" />
              </span>
            </Card>
          </Link>

          <Link to="/student/login" className="group focus:outline-none">
            <Card
              hover
              padding="lg"
              className="flex h-full flex-col items-center text-center border-2 border-transparent group-hover:border-brand-primary/50"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-bg-tint p-3 transition-transform group-hover:scale-105">
                <img
                  src="/assets/student_icon.png"
                  alt="Student"
                  className="h-full w-full object-contain"
                />
              </div>
              <h2 className="text-xl font-extrabold text-brand-slate">Student</h2>
              <p className="mt-1.5 text-sm text-brand-subtext">
                View your allocated exam room &amp; seat number
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-brand-primary group-hover:translate-x-0.5 transition-transform">
                Continue as Student <ChevronRight className="h-4 w-4" />
              </span>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
