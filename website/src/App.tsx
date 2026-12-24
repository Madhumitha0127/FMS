import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { SeatingProvider } from './store/SeatingContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Skeleton } from './components/ui';

// Route-based code splitting (Step 11 optimization)
const SplashPage = lazy(() => import('./pages/SplashPage'));
const PremiumPage = lazy(() => import('./pages/PremiumPage'));
const RoleSelectPage = lazy(() => import('./pages/RoleSelectPage'));

const FacultyLoginPage = lazy(() => import('./pages/auth/FacultyLoginPage'));
const FacultySignupPage = lazy(() => import('./pages/auth/FacultySignupPage'));
const StudentLoginPage = lazy(() => import('./pages/auth/StudentLoginPage'));
const StudentSignupPage = lazy(() => import('./pages/auth/StudentSignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));

const FacultyDashboardPage = lazy(() => import('./pages/faculty/FacultyDashboardPage'));
const GenerateSeatsPage = lazy(() => import('./pages/faculty/GenerateSeatsPage'));
const ViewSeatsPage = lazy(() => import('./pages/faculty/ViewSeatsPage'));
const InvigilatorRoomsPage = lazy(() => import('./pages/faculty/InvigilatorRoomsPage'));
const AttendancePage = lazy(() => import('./pages/faculty/AttendancePage'));
const SelectAbsentPage = lazy(() => import('./pages/faculty/SelectAbsentPage'));
const AbsenteeListPage = lazy(() => import('./pages/faculty/AbsenteeListPage'));
const FacultyProfilePage = lazy(() => import('./pages/faculty/FacultyProfilePage'));

const StudentSearchPage = lazy(() => import('./pages/student/StudentSearchPage'));
const StudentResultPage = lazy(() => import('./pages/student/StudentResultPage'));
const StudentProfilePage = lazy(() => import('./pages/student/StudentProfilePage'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-findseat-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4 rounded-card bg-white p-8 shadow-card">
        <Skeleton className="mx-auto h-14 w-14 rounded-2xl" />
        <Skeleton className="mx-auto h-5 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SeatingProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Onboarding & Auth */}
                <Route path="/" element={<SplashPage />} />
                <Route path="/premium" element={<PremiumPage />} />
                <Route path="/role-select" element={<RoleSelectPage />} />

                <Route path="/faculty/login" element={<FacultyLoginPage />} />
                <Route path="/faculty/signup" element={<FacultySignupPage />} />
                <Route path="/student/login" element={<StudentLoginPage />} />
                <Route path="/student/signup" element={<StudentSignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* Faculty Protected Routes */}
                <Route element={<ProtectedRoute role="faculty" />}>
                  <Route path="/faculty/dashboard" element={<FacultyDashboardPage />} />
                  <Route path="/faculty/generate-seats" element={<GenerateSeatsPage />} />
                  <Route path="/faculty/view-seats" element={<ViewSeatsPage />} />
                  <Route path="/faculty/invigilator" element={<InvigilatorRoomsPage />} />
                  <Route path="/faculty/attendance/:roomNo" element={<AttendancePage />} />
                  <Route path="/faculty/attendance/:roomNo/absentees" element={<SelectAbsentPage />} />
                  <Route path="/faculty/absentees" element={<AbsenteeListPage />} />
                  <Route path="/faculty/profile" element={<FacultyProfilePage />} />
                </Route>

                {/* Student Protected Routes */}
                <Route element={<ProtectedRoute role="student" />}>
                  <Route path="/student/dashboard" element={<StudentSearchPage />} />
                  <Route path="/student/result" element={<StudentResultPage />} />
                  <Route path="/student/profile" element={<StudentProfilePage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </SeatingProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
