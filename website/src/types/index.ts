export type UserRole = 'faculty' | 'student';

export interface FacultyUser {
  id: string;
  full_name: string;
  email: string;
  department: string;
  profile_image: string | null;
}

export interface StudentUser {
  id: string;
  roll_no: string;
  full_name: string;
  email: string;
  department: string;
  year: string;
  profile_image: string | null;
}

export interface AuthSession {
  role: UserRole;
  user: FacultyUser | StudentUser;
  loggedInAt: string;
}

export interface StudentSeatResult {
  roll_no: string;
  room_no: string;
  seat_no: string;
  subject_code: string;
  department?: string;
}

export interface UploadCsvResponse {
  status: boolean;
  message: string;
  upload_id: number;
  students_parsed?: number;
  seats_assigned?: number;
  students_preview?: Array<{ roll: string; name: string }>;
}

export interface AssignedSeatDetail {
  seat_no: string;
  roll: string;
  subject: string;
  room_no: string;
  table_no: number;
  department: string;
}

export interface AssignmentTable {
  table_no: number;
  seats: string[];
}

export interface AssignmentRoom {
  room_id: number;
  room_name: string;
  tables: AssignmentTable[];
}

export interface GenerateSeatingResponse {
  success: boolean;
  message: string;
  students_count?: number;
  seats_available?: number;
  assigned_count?: number;
  departments?: string[];
  assigned?: AssignedSeatDetail[];
  assignments?: AssignmentRoom[];
}

export interface GeneratedSeatCell {
  roll: string | null;
  name: string | null;
}

export interface GeneratedTableLayout {
  table_no: number;
  rows: number;
  cols: number;
  seats: (GeneratedSeatCell | null)[][];
}

export interface GetGeneratedSeatsResponse {
  status: boolean;
  room_no: string;
  tables: GeneratedTableLayout[];
  message?: string;
}

export interface SeatingSessionData {
  uploadId: number;
  examDate: string;
  session: 'FN' | 'AN';
  roomInput: string;
  fileName: string;
  studentsCount: number;
  seatsAvailable: number;
  assignedCount: number;
  departments: string[];
  assigned: AssignedSeatDetail[];
  assignments: AssignmentRoom[];
  generatedAt: string;
}

export interface AbsenteeRecord {
  id: string;
  room: string;
  examDate: string;
  session: string;
  frontImage?: string;
  backImage?: string;
  frontCount: number;
  backCount: number;
  totalAssigned: number;
  presentCount: number;
  absentCount: number;
  absentRollNumbers: string[];
  createdAt: string;
  uploadedToServer?: boolean;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
}
