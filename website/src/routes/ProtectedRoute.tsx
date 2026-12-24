import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import type { UserRole } from '../types';

export function ProtectedRoute({ role }: { role: UserRole }) {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to={role === 'faculty' ? '/faculty/login' : '/student/login'} replace />;
  }

  if (session.role !== role) {
    return (
      <Navigate
        to={session.role === 'faculty' ? '/faculty/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
}
