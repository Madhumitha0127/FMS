package com.example.mysample.api;

import com.google.gson.annotations.SerializedName;

public class UploadCSVRequest {
    @SerializedName("file")
    private String file;

    @SerializedName("exam_code")
    private String examCode;

    public UploadCSVRequest() {
    }

    public UploadCSVRequest(String file, String examCode) {
        this.file = file;
        this.examCode = examCode;
    }

    public String getFile() {
        return file;
    }

    public void setFile(String file) {
        this.file = file;
    }

    public String getExamCode() {
        return examCode;
    }

    public void setExamCode(String examCode) {
        this.examCode = examCode;
    }
}
