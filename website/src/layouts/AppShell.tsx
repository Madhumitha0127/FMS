import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  User,
  LogOut,
  FileSpreadsheet,
  LayoutGrid,
  ClipboardList,
  Search,
  Menu,
  X,
  Grid3X3,
} from 'lucide-react';
import { Avatar, LogoutDialog } from '../components/ui';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import type { FacultyUser, StudentUser } from '../types';
import { cn } from '../utils/helpers';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export function AppShell({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  const { session, isFaculty, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const user = session?.user as (FacultyUser | StudentUser) | undefined;

  const facultyNav: NavItem[] = [
    { to: '/faculty/dashboard', label: 'Home', icon: <Home className="h-5 w-5" />, end: true },
    { to: '/faculty/generate-seats', label: 'Generate Seats', icon: <FileSpreadsheet className="h-5 w-5" /> },
    { to: '/faculty/view-seats', label: 'View Seating', icon: <Grid3X3 className="h-5 w-5" /> },
    { to: '/faculty/invigilator', label: 'Invigilator Rooms', icon: <LayoutGrid className="h-5 w-5" /> },
    { to: '/faculty/absentees', label: 'Absentee List', icon: <ClipboardList className="h-5 w-5" /> },
    { to: '/faculty/profile', label: 'Profile', icon: <User className="h-5 w-5" /> },
  ];

  const studentNav: NavItem[] = [
    { to: '/student/dashboard', label: 'Home', icon: <Home className="h-5 w-5" />, end: true },
    { to: '/student/result', label: 'Seat Result', icon: <Search className="h-5 w-5" /> },
    { to: '/student/profile', label: 'Profile', icon: <User className="h-5 w-5" /> },
  ];

  const navItems = isFaculty ? facultyNav : studentNav;
  const mobileBottomItems = isFaculty
    ? [facultyNav[0], facultyNav[5]]
    : [studentNav[0], studentNav[2]];

  const profileRoute = isFaculty ? '/faculty/profile' : '/student/profile';

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    logout();
    toast.success('Logout successful');
    navigate('/role-select', { replace: true });
  };

  return (
    <div className="min-h-screen bg-findseat-gradient flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-sky-100 shadow-sm z-30 no-print">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-sky-100">
          <img
            src="/assets/find_my_seat_logo.png"
            alt="FIND MY SEAT"
            className="h-10 w-10 rounded-xl object-contain bg-brand-bg-tint p-1"
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold tracking-tight text-brand-navy truncate">
              FIND MY SEAT
            </p>
            <p className="text-[11px] font-medium text-brand-primary uppercase tracking-wider">
              {isFaculty ? 'Faculty Portal' : 'Student Portal'}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1 scrollbar-thin" aria-label="Sidebar navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150',
                  isActive
                    ? 'bg-brand-primary text-white shadow-button'
                    : 'text-brand-slate hover:bg-brand-bg-tint/80 hover:text-brand-navy'
                )
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sky-100 p-4 space-y-3">
          <Link
            to={profileRoute}
            className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-brand-bg-tint/60"
          >
            <Avatar src={user?.profile_image} name={user?.full_name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-brand-navy">{user?.full_name || (isFaculty ? 'Faculty' : 'Student')}</p>
              <p className="truncate text-xs text-brand-subtext">{user?.email || ''}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-brand-navy/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 max-w-[82vw] flex-col bg-white shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between border-b border-sky-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/find_my_seat_logo.png"
                  alt="FIND MY SEAT"
                  className="h-9 w-9 rounded-xl bg-brand-bg-tint p-1 object-contain"
                />
                <span className="text-sm font-extrabold text-brand-navy">FIND MY SEAT</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-bg-tint hover:text-brand-navy"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-brand-primary text-white shadow-button'
                        : 'text-brand-slate hover:bg-brand-bg-tint/80'
                    )
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-sky-100 p-4">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setLogoutOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/80 bg-white/85 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-brand-slate hover:bg-brand-bg-tint lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold text-brand-navy sm:text-xl">
                {title || `Welcome, ${user?.full_name || (isFaculty ? 'Faculty' : 'Student')}`}
              </h1>
              <p className="truncate text-xs text-brand-subtext sm:text-sm">
                {subtitle || user?.email || ''}
              </p>
            </div>
          </div>

          <Link
            to={profileRoute}
            className="flex items-center gap-2.5 rounded-full p-1 pr-2 transition hover:bg-brand-bg-tint/70 shrink-0"
            title="View Profile"
          >
            <Avatar src={user?.profile_image} name={user?.full_name} size="md" />
            <span className="hidden text-right sm:block">
              <span className="block max-w-[140px] truncate text-xs font-bold text-brand-navy">
                {user?.full_name || (isFaculty ? 'Faculty' : 'Student')}
              </span>
              <span className="block text-[11px] font-medium text-brand-primary capitalize">
                {session?.role}
              </span>
            </span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation (mirrors Android bottom_nav.xml) */}
        <nav
          className="fixed bottom-0 inset-x-0 z-20 flex h-16 items-center justify-around border-t border-sky-100 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_-8px_rgba(10,37,64,0.12)] lg:hidden no-print"
          aria-label="Bottom navigation"
        >
          {mobileBottomItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-xs font-semibold transition-colors',
                  isActive ? 'text-brand-primary-dark' : 'text-brand-primary/80 hover:text-brand-primary'
                )
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-xs font-semibold text-brand-primary/80 hover:text-rose-600 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <LogoutDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
