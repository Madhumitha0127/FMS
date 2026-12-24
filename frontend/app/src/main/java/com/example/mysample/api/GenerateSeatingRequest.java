package com.example.mysample.api;

import com.google.gson.annotations.SerializedName;

public class GenerateSeatingRequest {
    @SerializedName("exam_id")
    private int examId;

    @SerializedName("upload_id")
    private int uploadId;

    @SerializedName("per_table")
    private int perTable;

    public GenerateSeatingRequest() {
    }

    public GenerateSeatingRequest(int examId, int perTable) {
        this.examId = examId;
        this.perTable = perTable;
    }

    public int getExamId() {
        return examId;
    }

    public void setExamId(int examId) {
        this.examId = examId;
    }

    public int getUploadId() {
        return uploadId;
    }

    public void setUploadId(int uploadId) {
        this.uploadId = uploadId;
    }

    public int getPerTable() {
        return perTable;
    }

    public void setPerTable(int perTable) {
        this.perTable = perTable;
    }
}
