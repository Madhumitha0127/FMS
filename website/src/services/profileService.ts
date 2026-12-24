import { apiClient } from './apiClient';
import type { FacultyUser, StudentUser } from '../types';

interface ProfileResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

interface UpdateProfileResponse {
  success: boolean;
  message?: string;
  profile_image?: string | null;
}

export const profileService = {
  async getFacultyProfile(email: string): Promise<FacultyUser> {
    const body = new URLSearchParams();
    body.append('email', email);
    const { data } = await apiClient.post<ProfileResponse<FacultyUser>>(
      '/faculty_get_profile.php',
      body,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    if (!data?.success || !data.data) {
      throw new Error(data?.message || 'Faculty profile not found');
    }
    return {
      ...data.data,
      id: String(data.data.id),
      profile_image: data.data.profile_image || null,
    };
  },

  async updateFacultyProfile(params: {
    id: string | number;
    full_name: string;
    email: string;
    department: string;
    profileImageFile?: File | null;
  }): Promise<{ message: string; profile_image: string | null }> {
    const formData = new FormData();
    formData.append('id', String(params.id));
    formData.append('full_name', params.full_name);
    formData.append('email', params.email);
    formData.append('department', params.department);
    if (params.profileImageFile) {
      formData.append('profile_image', params.profileImageFile);
    }

    const { data } = await apiClient.post<UpdateProfileResponse>(
      '/faculty_update_profile.php',
      formData
    );
    if (!data?.success) {
      throw new Error(data?.message || 'Failed to update faculty profile');
    }
    return {
      message: data.message || 'Profile updated successfully',
      profile_image: data.profile_image ?? null,
    };
  },

  async uploadFacultyProfileImage(
    teacherId: string | number,
    profileImageFile: File
  ): Promise<{ message: string; profile_image: string | null }> {
    const formData = new FormData();
    formData.append('teacher_id', String(teacherId));
    formData.append('profile_image', profileImageFile);

    const { data } = await apiClient.post<UpdateProfileResponse>(
      '/update_faculty_profile_image.php',
      formData
    );
    if (!data?.success) {
      throw new Error(data?.message || 'Failed to upload profile image');
    }
    return {
      message: data.message || 'Profile image updated successfully',
      profile_image: data.profile_image ?? null,
    };
  },

  async getStudentProfile(rollNo: string): Promise<StudentUser> {
    const { data } = await apiClient.post<ProfileResponse<StudentUser>>(
      '/student_get_profile.php',
      { roll_no: rollNo },
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (!data?.success || !data.data) {
      throw new Error(data?.message || 'Student profile not found');
    }
    return {
      ...data.data,
      id: String(data.data.id),
      profile_image: data.data.profile_image || null,
    };
  },

  async updateStudentProfile(params: {
    id: string | number;
    full_name: string;
    email: string;
    department: string;
    year: string;
    existingImage?: string | null;
    profileImageFile?: File | null;
  }): Promise<{ message: string; profile_image: string | null }> {
    const formData = new FormData();
    formData.append('id', String(params.id));
    formData.append('full_name', params.full_name);
    formData.append('email', params.email);
    formData.append('department', params.department);
    formData.append('year', params.year);
    formData.append('profile_image', params.existingImage || '');
    if (params.profileImageFile) {
      formData.append('profile_image', params.profileImageFile);
    }

    const { data } = await apiClient.post<UpdateProfileResponse>(
      '/student_update_profile.php',
      formData
    );
    if (!data?.success) {
      throw new Error(data?.message || 'Failed to update student profile');
    }
    return {
      message: data.message || 'Profile updated successfully',
      profile_image: data.profile_image ?? null,
    };
  },
};
