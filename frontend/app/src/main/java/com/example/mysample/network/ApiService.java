package com.example.mysample.network;

import com.example.mysample.models.ForgotPasswordRequest;
import com.example.mysample.models.LoginRequest;
import com.example.mysample.models.LoginResponse;
import com.example.mysample.models.SeatingResponse;
import com.example.mysample.models.SignupRequest;
import com.example.mysample.models.SignupResponse;
import com.example.mysample.models.UploadResponse;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Field;
import retrofit2.http.FormUrlEncoded;
import retrofit2.http.GET;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.Part;
import retrofit2.http.Query;

public interface ApiService {

    // =========================
    // STUDENT SIDE
    // =========================

    // Student Login
        @POST("student_login.php")
    Call<LoginResponse> studentLogin(@Body LoginRequest request);

    // Student Signup
        @POST("student_signup.php")
    Call<SignupResponse> studentSignup(@Body SignupRequest request);

    // Student Forgot Password
        @POST("forgotpassword.php")
    Call<LoginResponse> studentForgotPassword(@Body ForgotPasswordRequest request);

    // Student Search Seat
        @GET("student_search_seat.php")
    Call<SeatingResponse> studentSearchSeat(@Query("roll_no") String rollNo);


    // =========================
    // TEACHER / FACULTY SIDE
    // =========================

    // Teacher Login
        @POST("teacher_login.php")
    Call<LoginResponse> teacherLogin(@Body LoginRequest request);

    // Teacher Signup
        @POST("teacher_signup.php")
    Call<SignupResponse> teacherSignup(@Body SignupRequest request);

    // Teacher Forgot Password
        @POST("forgotpassword.php")
    Call<LoginResponse> teacherForgotPassword(@Body ForgotPasswordRequest request);


    // =========================
    // CSV UPLOAD & SEATING
    // =========================

    // Upload CSV (after date + session selection)
        @Multipart
        @POST("upload_csv.php")
    Call<UploadResponse> uploadCSV(
            @Part MultipartBody.Part csvFile,
            @Part("teacher_id") RequestBody teacherId,
            @Part("room_no") RequestBody roomNo,
            @Part("exam_date") RequestBody examDate,
            @Part("session") RequestBody session
    );

    // Generate Seating
        @FormUrlEncoded
        @POST("seating_generator.php")
    Call<SeatingResponse> generateSeating(
            @Field("upload_id") int uploadId,
            @Field("per_table") int perTable
    );

    // Final Seating Layout Page
        @GET("get_generated_seats.php")
    Call<SeatingResponse> getGeneratedSeats();

    // Generate PDF for Seating Arrangement
        @FormUrlEncoded
        @POST("generate_pdf.php")
    Call<ResponseBody> generatePDF(
            @Field("upload_id") int uploadId
    );

    // =========================
    // FACULTY PROFILE
    // =========================

    // Get Faculty Profile
        @FormUrlEncoded
        @POST("faculty_get_profile.php")
    Call<LoginResponse> getFacultyProfile(
            @Field("email") String email
    );

    // Update Faculty Profile with optional image
        @Multipart
        @POST("faculty_update_profile.php")
    Call<LoginResponse> updateFacultyProfile(
            @Part("id") RequestBody id,
            @Part("full_name") RequestBody fullName,
            @Part("email") RequestBody email,
            @Part("department") RequestBody department,
            @Part MultipartBody.Part profileImage
    );

    // Update Faculty Profile without image
        @FormUrlEncoded
        @POST("faculty_update_profile.php")
    Call<LoginResponse> updateFacultyProfileNoImage(
            @Field("id") int id,
            @Field("full_name") String fullName,
            @Field("email") String email,
            @Field("department") String department
    );

    // Upload Faculty Profile Image Only
        @Multipart
        @POST("update_faculty_profile_image.php")
        Call<okhttp3.ResponseBody> uploadFacultyProfileImage(
            @Part("teacher_id") RequestBody teacherId,
            @Part MultipartBody.Part profileImage
        );

    // =========================
    // STUDENT PROFILE
    // =========================

    // Get Student Profile
        @POST("student_get_profile.php")
    Call<LoginResponse> getStudentProfile(@Body LoginRequest request);

    // Update Student Profile with image
        @Multipart
        @POST("student_update_profile.php")
    Call<LoginResponse> updateStudentProfile(
            @Part("id") RequestBody id,
            @Part("full_name") RequestBody fullName,
            @Part("email") RequestBody email,
            @Part("department") RequestBody department,
            @Part("year") RequestBody year,
            @Part("profile_image") RequestBody existingImage,
            @Part MultipartBody.Part profileImageFile
    );

    // Update Student Profile without image
        @FormUrlEncoded
        @POST("student_update_profile.php")
    Call<LoginResponse> updateStudentProfileNoImage(
            @Field("id") int id,
            @Field("full_name") String fullName,
            @Field("email") String email,
            @Field("department") String department,
            @Field("year") String year,
            @Field("profile_image") String profileImage
    );
}
