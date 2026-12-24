export const DEPARTMENTS = [
  'BCOM',
  'MCA',
  'BBA',
  'BSC',
  'BCA',
  'BCOM GEN',
  'BCOM HON',
] as const;

export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'] as const;

export const SESSIONS = ['FN', 'AN'] as const;

export const INVIGILATOR_ROOMS = [
  '201', '202', '203', '204', '205', '206', '207', '208',
  '301', '302', '303', '304', '305', '306', '307', '308',
  '401', '402', '403', '404', '405', '406', '407', '408',
] as const;

export const ROOM_FLOORS = [
  { label: '2nd Floor', rooms: ['201', '202', '203', '204', '205', '206', '207', '208'] },
  { label: '3rd Floor', rooms: ['301', '302', '303', '304', '305', '306', '307', '308'] },
  { label: '4th Floor', rooms: ['401', '402', '403', '404', '405', '406', '407', '408'] },
] as const;

export const STORAGE_KEYS = {
  AUTH_SESSION: 'findseat_auth_session',
  ABSENTEE_RECORDS: 'findseat_absentee_records',
  LAST_SEATING: 'findseat_last_seating',
  EXAM_DRAFT: 'findseat_exam_draft',
} as const;

export const DEFAULT_TOTAL_ASSIGNED = 32;
export const TABLE_ROWS = 4;
export const TABLE_COLS = 5;
export const TABLES_PER_ROOM = 4;

export const ROOM_NUMBER_REGEX = /^[0-9]+(,[0-9]+)*$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^[A-Za-z0-9]{4,}$/;

export const DEPT_BADGE_COLORS = [
  'bg-sky-100 text-sky-800 border-sky-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-rose-100 text-rose-800 border-rose-200',
  'bg-violet-100 text-violet-800 border-violet-200',
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-cyan-100 text-cyan-800 border-cyan-200',
] as const;
