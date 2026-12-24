import { apiClient } from './apiClient';
import type {
  GenerateSeatingResponse,
  GetGeneratedSeatsResponse,
  StudentSeatResult,
  UploadCsvResponse,
} from '../types';

interface SearchSeatApiResponse {
  success: boolean;
  seat?: StudentSeatResult;
  message?: string;
}

export const seatingService = {
  async uploadCsv(params: {
    file: File;
    teacherId: string | number;
    roomNo: string;
    examDate: string;
    session: string;
  }): Promise<UploadCsvResponse> {
    const formData = new FormData();
    formData.append('csv_file', params.file);
    formData.append('teacher_id', String(params.teacherId));
    formData.append('room_no', params.roomNo);
    formData.append('exam_date', params.examDate);
    formData.append('session', params.session);

    const { data } = await apiClient.post<UploadCsvResponse>('/upload_csv.php', formData);
    if (!data?.status) {
      throw new Error(data?.message || 'CSV upload failed');
    }
    return data;
  },

  async generateSeating(uploadId: number, perTable = 8): Promise<GenerateSeatingResponse> {
    const body = new URLSearchParams();
    body.append('upload_id', String(uploadId));
    body.append('per_table', String(perTable));

    const { data } = await apiClient.post<GenerateSeatingResponse>(
      '/seating_generator.php',
      body,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    if (!data?.success) {
      throw new Error(data?.message || 'Seating generation failed');
    }
    return data;
  },

  async getGeneratedSeats(uploadId: number, roomNo: string): Promise<GetGeneratedSeatsResponse> {
    const { data } = await apiClient.get<GetGeneratedSeatsResponse>('/get_generated_seats.php', {
      params: { upload_id: uploadId, room_no: roomNo },
    });
    if (!data?.status) {
      throw new Error(data?.message || 'Unable to load generated seats');
    }
    return data;
  },

  async studentSearchSeat(rollNo: string): Promise<StudentSeatResult> {
    const { data } = await apiClient.get<SearchSeatApiResponse>('/student_search_seat.php', {
      params: { roll_no: rollNo.trim() },
    });
    if (!data?.success || !data.seat) {
      throw new Error(data?.message || `Seat not found for roll number: ${rollNo}`);
    }
    return data.seat;
  },
};
