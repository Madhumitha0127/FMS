import { apiClient } from './apiClient';
import type { FacultyUser, StudentUser } from '../types';

export interface TeacherLoginPayload {
  email: string;
  password: string;
}

export interface StudentLoginPayload {
  roll_no: string;
  password: string;
}

export interface TeacherSignupPayload {
  full_name: string;
  department: string;
  email: string;
  password: string;
}

export interface StudentSignupPayload {
  full_name: string;
  roll_no: string;
  department: string;
  year: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
  password: string;
}

interface LoginApiResponse<T> {
  status?: boolean;
  success?: boolean;
  message?: string;
  teacher?: T;
  student?: T;
}

interface StatusApiResponse {
  status?: boolean;
  success?: boolean;
  message?: string;
}

export const authService = {
  async teacherLogin(payload: TeacherLoginPayload): Promise<FacultyUser> {
    const { data } = await apiClient.post<LoginApiResponse<FacultyUser>>(
      '/teacher_login.php',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.status || !data.teacher) {
      throw new Error(data?.message || 'Invalid email or password');
    }
    return {
      ...data.teacher,
      id: String(data.teacher.id),
      profile_image: data.teacher.profile_image || null,
    };
  },

  async teacherSignup(payload: TeacherSignupPayload): Promise<string> {
    const { data } = await apiClient.post<StatusApiResponse>(
      '/teacher_signup.php',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.status) {
      throw new Error(data?.message || 'Registration failed');
    }
    return data.message || 'Teacher registered successfully';
  },

  async studentLogin(payload: StudentLoginPayload): Promise<StudentUser> {
    const { data } = await apiClient.post<LoginApiResponse<StudentUser>>(
      '/student_login.php',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.status || !data.student) {
      throw new Error(data?.message || 'Invalid roll number or password');
    }
    return {
      ...data.student,
      id: String(data.student.id),
      profile_image: data.student.profile_image || null,
    };
  },

  async studentSignup(payload: StudentSignupPayload): Promise<string> {
    const { data } = await apiClient.post<StatusApiResponse>(
      '/student_signup.php',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.status) {
      throw new Error(data?.message || 'Registration failed');
    }
    return data.message || 'Student registered successfully';
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<string> {
    const { data } = await apiClient.post<StatusApiResponse>(
      '/forgotpassword.php',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.success) {
      throw new Error(data?.message || 'Failed to update password');
    }
    return data.message || 'Password updated successfully';
  },
};
