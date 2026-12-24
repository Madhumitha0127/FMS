package com.example.mysample.models;

import java.util.List;
import java.util.Map;

public class UploadResponse {
    public boolean status;
    public String message;
    public int upload_id;
    public int students_parsed;
    public List<Map<String, String>> students_preview;
}
