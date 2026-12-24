import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import type { SeatingSessionData } from '../types';

interface ExamDraft {
  examDate: string; // YYYY-MM-DD
  session: '' | 'FN' | 'AN';
}

interface SeatingContextValue {
  examDraft: ExamDraft;
  setExamDraft: (draft: ExamDraft) => void;
  lastSeating: SeatingSessionData | null;
  setLastSeating: (data: SeatingSessionData | null) => void;
}

const SeatingContext = createContext<SeatingContextValue | null>(null);

function loadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function SeatingProvider({ children }: { children: ReactNode }) {
  const [examDraft, setExamDraftState] = useState<ExamDraft>(
    () => loadJson<ExamDraft>(STORAGE_KEYS.EXAM_DRAFT) ?? { examDate: '', session: '' }
  );
  const [lastSeating, setLastSeatingState] = useState<SeatingSessionData | null>(() =>
    loadJson<SeatingSessionData>(STORAGE_KEYS.LAST_SEATING)
  );

  const setExamDraft = useCallback((draft: ExamDraft) => {
    setExamDraftState(draft);
    localStorage.setItem(STORAGE_KEYS.EXAM_DRAFT, JSON.stringify(draft));
  }, []);

  const setLastSeating = useCallback((data: SeatingSessionData | null) => {
    setLastSeatingState(data);
    if (data) {
      try {
        localStorage.setItem(STORAGE_KEYS.LAST_SEATING, JSON.stringify(data));
      } catch {
        // Ignore storage quota issues for huge seating sets; keep in memory
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.LAST_SEATING);
    }
  }, []);

  return (
    <SeatingContext.Provider value={{ examDraft, setExamDraft, lastSeating, setLastSeating }}>
      {children}
    </SeatingContext.Provider>
  );
}

export function useSeating() {
  const ctx = useContext(SeatingContext);
  if (!ctx) throw new Error('useSeating must be used inside SeatingProvider');
  return ctx;
}
