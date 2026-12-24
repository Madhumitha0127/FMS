package com.example.mysample.api;

import android.util.Log;

import androidx.annotation.NonNull;

import com.example.mysample.models.SeatingResponse;
import com.example.mysample.models.UploadResponse;
import com.example.mysample.network.ApiService;

import java.io.File;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/**
 * Small helper demonstrating how to upload CSV (multipart) and then call seating_generator with upload_id.
 */
public class UploadHelper {

    public static void uploadCsvAndGenerate(File csvFile, int teacherId, String roomNo, ApiService api) {
        RequestBody reqFile = RequestBody.create(csvFile, MediaType.parse("text/csv"));
        MultipartBody.Part body = MultipartBody.Part.createFormData("csv_file", csvFile.getName(), reqFile);

        RequestBody teacherIdBody = RequestBody.create(String.valueOf(teacherId), MediaType.parse("text/plain"));
        RequestBody roomNoBody = RequestBody.create(roomNo != null ? roomNo : "R101", MediaType.parse("text/plain"));
        // optional exam_date and session (empty by default)
        RequestBody examDateBody = RequestBody.create("", MediaType.parse("text/plain"));
        RequestBody sessionBody = RequestBody.create("", MediaType.parse("text/plain"));

        Call<UploadResponse> call = api.uploadCSV(body, teacherIdBody, roomNoBody, examDateBody, sessionBody);
        call.enqueue(new Callback<UploadResponse>() {
            @Override
            public void onResponse(@NonNull Call<UploadResponse> call, @NonNull Response<UploadResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    UploadResponse resp = response.body();
                    if (resp.status) {
                        int uploadId = resp.upload_id;
                        // Now call seating generator with upload_id (important)
                        generateSeatingWithUploadId(uploadId, api);
                    } else {
                        Log.e("UploadHelper", "Upload failed: " + resp.message);
                    }
                } else {
                    Log.e("UploadHelper", "Upload server error");
                }
            }

            @Override
            public void onFailure(@NonNull Call<UploadResponse> call, @NonNull Throwable t) {
                Log.e("UploadHelper", "Upload network error", t);
            }
        });
    }

    private static void generateSeatingWithUploadId(int uploadId, ApiService api) {
        // seating_generator.php accepts upload_id. Use upload_id when using CSV uploads.
        Call<SeatingResponse> call = api.generateSeating(uploadId, 8); // per_table=8 or as needed
        call.enqueue(new Callback<SeatingResponse>() {
            @Override
            public void onResponse(@NonNull Call<SeatingResponse> call, @NonNull Response<SeatingResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    SeatingResponse sr = response.body();
                    if (sr.isSuccess()) {
                        Log.i("UploadHelper", "Seating generated successfully");
                    } else {
                        String msg = sr.getMessage();
                        Log.e("UploadHelper", "Seating generator: " + msg);
                    }
                } else {
                    Log.e("UploadHelper", "Seating generator server error");
                }
            }

            @Override
            public void onFailure(@NonNull Call<SeatingResponse> call, @NonNull Throwable t) {
                Log.e("UploadHelper", "Seating generator network error", t);
            }
        });
    }
}
