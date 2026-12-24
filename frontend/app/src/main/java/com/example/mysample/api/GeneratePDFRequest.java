package com.example.mysample.api;

import com.google.gson.annotations.SerializedName;

public class GeneratePDFRequest {
    @SerializedName("exam_code")
    private String examCode;

    @SerializedName("format")
    private String format;

    public GeneratePDFRequest() {
    }

    public GeneratePDFRequest(String examCode, String format) {
        this.examCode = examCode;
        this.format = format;
    }

    public String getExamCode() {
        return examCode;
    }

    public void setExamCode(String examCode) {
        this.examCode = examCode;
    }

    public String getFormat() {
        return format;
    }

    public void setFormat(String format) {
        this.format = format;
    }
}
