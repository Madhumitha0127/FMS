package com.example.mysample.network;

import android.content.Context;
import android.util.Log;

import com.example.mysample.api.ApiCallback;
import com.example.mysample.models.ForgotPasswordRequest;
import com.example.mysample.models.LoginRequest;
import com.example.mysample.models.LoginResponse;
import com.example.mysample.models.SeatingResponse;
import com.example.mysample.models.SignupRequest;
import com.example.mysample.models.SignupResponse;
import com.example.mysample.models.UploadResponse;

import java.io.File;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ApiRepository {

    private static final String TAG = "ApiRepository";
    private final ApiService apiService;
    private final Context context;

    // =========================
    // CONSTRUCTOR
    // =========================
    public ApiRepository(Context context) {
        this.context = context;
        apiService = ApiClient
                .getClient()
                .create(ApiService.class);
    }

    // Backward compatibility - default constructor
    public ApiRepository() {
        this.context = null;
        apiService = ApiClient
                .getClient()
                .create(ApiService.class);
    }

    // =========================
    // STUDENT SIDE
    // =========================

    public void studentLogin(
            String rollNo,
            String password,
            ApiCallback<LoginResponse> callback
    ) {
        LoginRequest request = new LoginRequest();
        request.setRollNo(rollNo);
        request.setPassword(password);
        enqueue(apiService.studentLogin(request), callback, "Student Login");
    }

    public void studentSignup(
            SignupRequest request,
            ApiCallback<SignupResponse> callback
    ) {
        enqueue(apiService.studentSignup(request), callback, "Student Signup");
    }

    public void studentForgotPassword(
            ForgotPasswordRequest request,
            ApiCallback<LoginResponse> callback
    ) {
        enqueue(apiService.studentForgotPassword(request), callback, "Student Forgot Password");
    }

    public void studentSearchSeat(
            String rollNo,
            ApiCallback<SeatingResponse> callback
    ) {
        enqueue(apiService.studentSearchSeat(rollNo), callback, "Student Search Seat");
    }

    // =========================
    // TEACHER / FACULTY SIDE
    // =========================

    public void teacherLogin(
            String email,
            String password,
            ApiCallback<LoginResponse> callback
    ) {
        LoginRequest request = new LoginRequest(email, password);
        enqueue(apiService.teacherLogin(request), callback, "Teacher Login");
    }

    public void teacherSignup(
            SignupRequest request,
            ApiCallback<SignupResponse> callback
    ) {
        enqueue(apiService.teacherSignup(request), callback, "Teacher Signup");
    }

    public void teacherForgotPassword(
            ForgotPasswordRequest request,
            ApiCallback<LoginResponse> callback
    ) {
        enqueue(apiService.teacherForgotPassword(request), callback, "Teacher Forgot Password");
    }

    // =========================
    // CSV UPLOAD
    // =========================

    public void uploadCSV(
            File csvFile,
            int teacherId,
            String roomNo,
            String examDate,
            String session,
            ApiCallback<UploadResponse> callback
    ) {

        if (csvFile == null || !csvFile.exists()) {
            callback.onError("CSV file not found");
            return;
        }

        RequestBody fileBody =
                RequestBody.create(csvFile, MediaType.parse("text/csv"));

        MultipartBody.Part filePart =
                MultipartBody.Part.createFormData(
                        "csv_file",
                        csvFile.getName(),
                        fileBody
                );

        RequestBody teacherIdBody =
                RequestBody.create(
                        String.valueOf(teacherId),
                        MediaType.parse("text/plain")
                );

        RequestBody roomNoBody =
                RequestBody.create(
                        roomNo == null ? "" : roomNo,
                        MediaType.parse("text/plain")
                );

        RequestBody examDateBody =
                RequestBody.create(
                        examDate == null ? "" : examDate,
                        MediaType.parse("text/plain")
                );

        RequestBody sessionBody =
                RequestBody.create(
                        session == null ? "" : session,
                        MediaType.parse("text/plain")
                );

        enqueue(
                apiService.uploadCSV(
                        filePart,
                        teacherIdBody,
                        roomNoBody,
                        examDateBody,
                        sessionBody
                ),
                callback,
                "Upload CSV"
        );
    }

    // =========================
    // SEATING
    // =========================

    public void generateSeating(
            int uploadId,
            int perTable,
            ApiCallback<SeatingResponse> callback
    ) {
        enqueue(
                apiService.generateSeating(uploadId, perTable),
                callback,
                "Generate Seating"
        );
    }

    public void getGeneratedSeats(
            ApiCallback<SeatingResponse> callback
    ) {
        enqueue(
                apiService.getGeneratedSeats(),
                callback,
                "Get Generated Seats"
        );
    }

    // =========================
    // FACULTY PROFILE
    // =========================

    public interface ResponseCallback {
        void onSuccess(String message);
        void onError(String error);
    }

    public void getFacultyProfile(
            String email,
            ResponseCallback callback
    ) {
        apiService.getFacultyProfile(email).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    LoginResponse body = response.body();
                    if (body.isSuccess() && body.getData() != null) {
                        callback.onSuccess(body.getMessage());
                    } else {
                        callback.onError(body != null ? body.getMessage() : "Unknown error");
                    }
                } else {
                    callback.onError("Get profile failed");
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                Log.e(TAG, "Get Faculty Profile error", t);
                callback.onError(t.getMessage());
            }
        });
    }

    public void updateFacultyProfile(
            int teacherId,
            String fullName,
            String email,
            String department,
            android.net.Uri imageUri,
            ResponseCallback callback
    ) {
        if (imageUri != null && context != null) {
            try {
                java.io.InputStream inputStream = context.getContentResolver().openInputStream(imageUri);
                byte[] buffer = new byte[1024];
                int bytesRead;
                java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream();
                while ((bytesRead = inputStream.read(buffer)) != -1) {
                    output.write(buffer, 0, bytesRead);
                }
                inputStream.close();
                byte[] imageBytes = output.toByteArray();

                RequestBody idBody = RequestBody.create(String.valueOf(teacherId), MediaType.parse("text/plain"));
                RequestBody nameBody = RequestBody.create(fullName, MediaType.parse("text/plain"));
                RequestBody emailBody = RequestBody.create(email, MediaType.parse("text/plain"));
                RequestBody deptBody = RequestBody.create(department, MediaType.parse("text/plain"));
                RequestBody imageBody = RequestBody.create(imageBytes, MediaType.parse("image/jpeg"));
                MultipartBody.Part imagePart = MultipartBody.Part.createFormData("profile_image", "profile.jpg", imageBody);

                apiService.updateFacultyProfile(idBody, nameBody, emailBody, deptBody, imagePart)
                        .enqueue(new Callback<LoginResponse>() {
                            @Override
                            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                                if (response.isSuccessful() && response.body() != null) {
                                    LoginResponse body = response.body();
                                    if (body.isSuccess()) {
                                        callback.onSuccess(body.getMessage());
                                    } else {
                                        callback.onError(body.getMessage());
                                    }
                                } else {
                                    callback.onError("Update failed");
                                }
                            }

                            @Override
                            public void onFailure(Call<LoginResponse> call, Throwable t) {
                                Log.e(TAG, "Update Faculty Profile error", t);
                                callback.onError(t.getMessage());
                            }
                        });
            } catch (Exception e) {
                Log.e(TAG, "Image processing error", e);
                callback.onError(e.getMessage());
            }
        } else {
            // Without image - use form-encoded
            apiService.updateFacultyProfileNoImage(teacherId, fullName, email, department)
                    .enqueue(new Callback<LoginResponse>() {
                        @Override
                        public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                            if (response.isSuccessful() && response.body() != null) {
                                LoginResponse body = response.body();
                                if (body.isSuccess()) {
                                    callback.onSuccess(body.getMessage());
                                } else {
                                    callback.onError(body.getMessage());
                                }
                            } else {
                                callback.onError("Update failed");
                            }
                        }

                        @Override
                        public void onFailure(Call<LoginResponse> call, Throwable t) {
                            Log.e(TAG, "Update Faculty Profile error", t);
                            callback.onError(t.getMessage());
                        }
                    });
        }
    }

    // Upload only profile image (dedicated endpoint)
    public void uploadProfileImage(
            int teacherId,
            android.net.Uri imageUri,
            ResponseCallback callback
    ) {
        if (imageUri == null || context == null) {
            callback.onError("Invalid image URI or context");
            return;
        }

        try {
            java.io.InputStream inputStream = context.getContentResolver().openInputStream(imageUri);
            byte[] buffer = new byte[1024];
            int bytesRead;
            java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream();
            while ((bytesRead = inputStream.read(buffer)) != -1) {
                output.write(buffer, 0, bytesRead);
            }
            inputStream.close();
            byte[] imageBytes = output.toByteArray();

            RequestBody idBody = RequestBody.create(String.valueOf(teacherId), MediaType.parse("text/plain"));
            RequestBody imageBody = RequestBody.create(imageBytes, MediaType.parse("image/jpeg"));
            MultipartBody.Part imagePart = MultipartBody.Part.createFormData("profile_image", "profile.jpg", imageBody);

            apiService.uploadFacultyProfileImage(idBody, imagePart)
                    .enqueue(new Callback<okhttp3.ResponseBody>() {
                        @Override
                        public void onResponse(Call<okhttp3.ResponseBody> call, Response<okhttp3.ResponseBody> response) {
                            if (response.isSuccessful() && response.body() != null) {
                                try {
                                    String bodyStr = response.body().string();
                                    com.google.gson.JsonObject obj = null;
                                    try {
                                        obj = new com.google.gson.JsonParser().parse(bodyStr).getAsJsonObject();
                                    } catch (Exception e) {
                                        // fallback empty
                                    }

                                    if (obj != null && obj.has("success") && obj.get("success").getAsBoolean()) {
                                        String imagePath = "";
                                        if (obj.has("profile_image") && !obj.get("profile_image").isJsonNull()) {
                                            imagePath = obj.get("profile_image").getAsString();
                                        }

                                        if (imagePath != null && !imagePath.isEmpty() && context != null) {
                                            android.content.SharedPreferences prefs = context.getSharedPreferences("FacultyPrefs", android.app.Service.MODE_PRIVATE);
                                            android.content.SharedPreferences.Editor editor = prefs.edit();
                                            editor.putString("profile_image", imagePath);
                                            editor.putLong("profile_image_version", System.currentTimeMillis());
                                            editor.apply();
                                        }

                                        String msg = obj.has("message") ? obj.get("message").getAsString() : "Upload successful";
                                        callback.onSuccess(msg);
                                        return;
                                    } else {
                                        String msg = (obj != null && obj.has("message")) ? obj.get("message").getAsString() : "Upload failed";
                                        callback.onError(msg);
                                        return;
                                    }
                                } catch (Exception e) {
                                    Log.e(TAG, "Error parsing upload response", e);
                                    callback.onError(e.getMessage());
                                    return;
                                }
                            } else {
                                callback.onError("Upload failed");
                            }
                        }

                        @Override
                        public void onFailure(Call<okhttp3.ResponseBody> call, Throwable t) {
                            Log.e(TAG, "Upload Faculty Profile Image error", t);
                            callback.onError(t.getMessage());
                        }
                    });
        } catch (Exception e) {
            Log.e(TAG, "Image processing error", e);
            callback.onError(e.getMessage());
        }
    }

    // =========================
    // COMMON ENQUEUE METHOD
    // =========================

    private <T> void enqueue(
            Call<T> call,
            ApiCallback<T> callback,
            String apiName
    ) {
        call.enqueue(new Callback<T>() {
            @Override
            public void onResponse(Call<T> call, Response<T> response) {
            if (response.isSuccessful() && response.body() != null) {
                callback.onSuccess(response.body());
            } else {
                String errMsg = apiName + " failed";
                try {
                if (response.errorBody() != null) {
                    String errBody = response.errorBody().string();
                    com.google.gson.JsonElement el = new com.google.gson.JsonParser().parse(errBody);
                    if (el != null && el.isJsonObject()) {
                    com.google.gson.JsonObject obj = el.getAsJsonObject();
                    if (obj.has("message")) {
                        errMsg = obj.get("message").getAsString();
                    }
                    }
                }
                } catch (Exception ignore) {
                }
                callback.onError(errMsg);
            }
            }

            @Override
            public void onFailure(Call<T> call, Throwable t) {
                Log.e(TAG, apiName + " error", t);
                                String msg = t.getMessage();
                                // Improve message for JSON parse errors
                                if (t instanceof com.google.gson.JsonParseException || t instanceof com.google.gson.stream.MalformedJsonException) {
                                        msg = "Invalid server response (malformed JSON)";
                                }
                                callback.onError(msg);
            }
        });
    }

    // =========================
    // STUDENT PROFILE
    // =========================

    public void getStudentProfile(
            String rollNo,
            ApiCallback<LoginResponse> callback
    ) {
        LoginRequest request = new LoginRequest();
        request.setRollNo(rollNo);
        enqueue(apiService.getStudentProfile(request), callback, "Get Student Profile");
    }

    public void updateStudentProfile(
            int id,
            String fullName,
            String email,
            String department,
            String year,
            String existingImage,
            File imageFile,
            ApiCallback<LoginResponse> callback
    ) {
        RequestBody idBody = RequestBody.create(String.valueOf(id), MediaType.parse("text/plain"));
        RequestBody nameBody = RequestBody.create(fullName, MediaType.parse("text/plain"));
        RequestBody emailBody = RequestBody.create(email, MediaType.parse("text/plain"));
        RequestBody deptBody = RequestBody.create(department, MediaType.parse("text/plain"));
        RequestBody yearBody = RequestBody.create(year, MediaType.parse("text/plain"));
        RequestBody imageBody = RequestBody.create(existingImage == null ? "" : existingImage, MediaType.parse("text/plain"));

        if (imageFile != null && imageFile.exists()) {
            RequestBody fileBody = RequestBody.create(imageFile, MediaType.parse("image/*"));
            MultipartBody.Part filePart = MultipartBody.Part.createFormData("profile_image", imageFile.getName(), fileBody);

            enqueue(apiService.updateStudentProfile(
                    idBody, nameBody, emailBody, deptBody, yearBody, imageBody, filePart
            ), callback, "Update Student Profile");
        } else {
            enqueue(apiService.updateStudentProfileNoImage(
                    id, fullName, email, department, year, existingImage
            ), callback, "Update Student Profile");
        }
    }

    // =========================
    // PDF DOWNLOAD
    // =========================

    /**
     * Download seating arrangement PDF
     * 
     * @param uploadId The upload ID containing seating data
     * @param callback Callback interface for handling PDF download
     */
    public void downloadSeatingPDF(
            int uploadId,
            ApiCallback<okhttp3.ResponseBody> callback
    ) {
        apiService.generatePDF(uploadId).enqueue(new Callback<okhttp3.ResponseBody>() {
            @Override
            public void onResponse(Call<okhttp3.ResponseBody> call, Response<okhttp3.ResponseBody> response) {
                if (response.isSuccessful() && response.body() != null) {
                    callback.onSuccess(response.body());
                } else {
                    String errorMsg = "Failed to download PDF";
                    try {
                        if (response.errorBody() != null) {
                            String errBody = response.errorBody().string();
                            com.google.gson.JsonElement el = new com.google.gson.JsonParser().parse(errBody);
                            if (el != null && el.isJsonObject()) {
                                com.google.gson.JsonObject obj = el.getAsJsonObject();
                                if (obj.has("message")) {
                                    errorMsg = obj.get("message").getAsString();
                                }
                            }
                        }
                    } catch (Exception ignore) {
                    }
                    callback.onError(errorMsg);
                }
            }

            @Override
            public void onFailure(Call<okhttp3.ResponseBody> call, Throwable t) {
                Log.e(TAG, "Download PDF error", t);
                callback.onError(t.getMessage() != null ? t.getMessage() : "Download failed");
            }
        });
    }
}
