import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import type { AuthSession, FacultyUser, StudentUser } from '../types';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isFaculty: boolean;
  isStudent: boolean;
  loginFaculty: (user: FacultyUser) => void;
  loginStudent: (user: StudentUser) => void;
  updateFacultyUser: (partial: Partial<FacultyUser>) => void;
  updateStudentUser: (partial: Partial<StudentUser>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed && (parsed.role === 'faculty' || parsed.role === 'student') && parsed.user) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession());

  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  }, [session]);

  const loginFaculty = useCallback((user: FacultyUser) => {
    // Always replace old session completely to prevent data mixing (mirrors Android SessionManager)
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    setSession({ role: 'faculty', user, loggedInAt: new Date().toISOString() });
  }, []);

  const loginStudent = useCallback((user: StudentUser) => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    setSession({ role: 'student', user, loggedInAt: new Date().toISOString() });
  }, []);

  const updateFacultyUser = useCallback((partial: Partial<FacultyUser>) => {
    setSession((prev) => {
      if (!prev || prev.role !== 'faculty') return prev;
      return { ...prev, user: { ...prev.user, ...partial } as FacultyUser };
    });
  }, []);

  const updateStudentUser = useCallback((partial: Partial<StudentUser>) => {
    setSession((prev) => {
      if (!prev || prev.role !== 'student') return prev;
      return { ...prev, user: { ...prev.user, ...partial } as StudentUser };
    });
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        isFaculty: session?.role === 'faculty',
        isStudent: session?.role === 'student',
        loginFaculty,
        loginStudent,
        updateFacultyUser,
        updateStudentUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
