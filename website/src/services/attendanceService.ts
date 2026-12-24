import { apiClient } from './apiClient';
import { STORAGE_KEYS } from '../utils/constants';
import type { AbsenteeRecord } from '../types';

interface UploadAttendanceResponse {
  status: string;
  message: string;
}

export const attendanceService = {
  /**
   * Optional server upload matching upload_attendance_images.php.
   * Note: existing PHP script stores session as integer ('0') and lacks CORS headers;
   * Vite dev proxy handles CORS in local development.
   */
  async uploadAttendanceImages(params: {
    facultyId: string | number;
    roomNumber: string;
    examDate: string;
    session: string;
    frontFile: File;
    backFile: File;
  }): Promise<UploadAttendanceResponse> {
    const formData = new FormData();
    formData.append('faculty_id', String(params.facultyId));
    formData.append('room_number', params.roomNumber);
    formData.append('exam_date', params.examDate);
    formData.append('session', params.session);
    formData.append('image_front', params.frontFile);
    formData.append('image_back', params.backFile);

    const { data } = await apiClient.post<UploadAttendanceResponse>(
      '/upload_attendance_images.php',
      formData
    );
    if (data?.status !== 'success') {
      throw new Error(data?.message || 'Failed to upload attendance images');
    }
    return data;
  },

  /** Local absentee persistence mirroring Android's AbsenteePrefs SharedPreferences. */
  getRecords(): AbsenteeRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ABSENTEE_RECORDS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveRecord(record: AbsenteeRecord): AbsenteeRecord[] {
    const existing = this.getRecords();
    const updated = [record, ...existing];
    try {
      localStorage.setItem(STORAGE_KEYS.ABSENTEE_RECORDS, JSON.stringify(updated));
    } catch {
      // If data URL images exceed localStorage quota, store metadata without embedded blobs
      const slimRecord: AbsenteeRecord = {
        ...record,
        frontImage: undefined,
        backImage: undefined,
      };
      const slimList = [slimRecord, ...existing];
      localStorage.setItem(STORAGE_KEYS.ABSENTEE_RECORDS, JSON.stringify(slimList));
      return slimList;
    }
    return updated;
  },

  deleteRecord(id: string): AbsenteeRecord[] {
    const updated = this.getRecords().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.ABSENTEE_RECORDS, JSON.stringify(updated));
    return updated;
  },

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.ABSENTEE_RECORDS);
  },
};
