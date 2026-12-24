package com.example.mysample;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.Window;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.textfield.TextInputEditText;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.List;

public class SelectAbsentStudentActivity extends AppCompatActivity {

    private int maxSelectionCount = 0;
    private LinearLayout absenteeContainer;
    private final List<TextInputEditText> absenteeEditTexts = new ArrayList<>();
    private Uri imageUri1, imageUri2;
    private String room, examDate, session;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.select_absent_activity);

        maxSelectionCount = getIntent().getIntExtra("absent_count", 0);
        String imageUri1String = getIntent().getStringExtra("image_uri_1");
        String imageUri2String = getIntent().getStringExtra("image_uri_2");
        room = getIntent().getStringExtra("room");
        examDate = getIntent().getStringExtra("exam_date");
        session = getIntent().getStringExtra("session");

        if (imageUri1String != null) {
            imageUri1 = Uri.parse(imageUri1String);
        }
        if (imageUri2String != null) {
            imageUri2 = Uri.parse(imageUri2String);
        }

        TextView tvSelectionHint = findViewById(R.id.tvSelectionHint);
        tvSelectionHint.setText("*you can only mark " + maxSelectionCount + " seats");

        absenteeContainer = findViewById(R.id.absentee_container);
        LayoutInflater inflater = LayoutInflater.from(this);

        for (int i = 1; i <= maxSelectionCount; i++) {
            View absenteeInputView = inflater.inflate(R.layout.item_absentee_input, absenteeContainer, false);
            TextView tvAbsenteeLabel = absenteeInputView.findViewById(R.id.tvAbsenteeLabel);
            tvAbsenteeLabel.setText("absentee " + i);
            TextInputEditText etRollNumber = absenteeInputView.findViewById(R.id.etRollNumber);
            absenteeEditTexts.add(etRollNumber);
            absenteeContainer.addView(absenteeInputView);
        }

        findViewById(R.id.ivBack).setOnClickListener(v -> finish());
        findViewById(R.id.btnConfirm).setOnClickListener(v -> {
            ArrayList<String> absentRollNumbers = new ArrayList<>();
            for (TextInputEditText editText : absenteeEditTexts) {
                String rollNumber = editText.getText().toString().trim();
                if (!rollNumber.isEmpty()) {
                    absentRollNumbers.add(rollNumber);
                }
            }

            if (absentRollNumbers.size() == maxSelectionCount) {
                showConfirmationDialog(absentRollNumbers);
            } else {
                Toast.makeText(this, "Please enter all roll numbers", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showConfirmationDialog(ArrayList<String> absentRollNumbers) {
        Dialog dialog = new Dialog(this);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.dialog_attendance_recorded);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));

        ImageView ivPreview1 = dialog.findViewById(R.id.ivPreview1);
        ImageView ivPreview2 = dialog.findViewById(R.id.ivPreview2);
        TextView tvPreview1Label = dialog.findViewById(R.id.tvPreview1Label);
        TextView tvPreview2Label = dialog.findViewById(R.id.tvPreview2Label);
        TextView tvAbsentStudents = dialog.findViewById(R.id.tvAbsentStudents);
        TextView tvRoom = dialog.findViewById(R.id.tvRoom);
        TextView tvExamDate = dialog.findViewById(R.id.tvExamDate);
        TextView tvSession = dialog.findViewById(R.id.tvSession);

        // Set room, date, and session
        if (room != null) {
            tvRoom.setText("Room " + room);
        }
        if (examDate != null) {
            tvExamDate.setText("Exam Date " + examDate);
        }
        if (session != null) {
            tvSession.setText("Session " + session);
        }

        if (imageUri1 != null) {
            ivPreview1.setImageURI(imageUri1);
            tvPreview1Label.setVisibility(View.GONE);
        }
        if (imageUri2 != null) {
            ivPreview2.setImageURI(imageUri2);
            tvPreview2Label.setVisibility(View.GONE);
        }

        StringBuilder absentStudentsText = new StringBuilder();
        for (String rollNumber : absentRollNumbers) {
            absentStudentsText.append(rollNumber).append(", ");
        }
        // Remove trailing comma and space
        if (absentStudentsText.length() > 2) {
            absentStudentsText.setLength(absentStudentsText.length() - 2);
        }
        tvAbsentStudents.setText(absentStudentsText.toString());

        dialog.findViewById(R.id.ivCloseDialog).setOnClickListener(v -> dialog.dismiss());
        dialog.findViewById(R.id.btnHome).setOnClickListener(v -> {
            Intent intent = new Intent(SelectAbsentStudentActivity.this, MLAttendanceActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });
        dialog.findViewById(R.id.btnSave).setOnClickListener(v -> {
            saveAbsenteeRecord(absentRollNumbers);
            Toast.makeText(this, "Details saved", Toast.LENGTH_SHORT).show();
            dialog.dismiss();
            // Navigate to absentee list
            Intent intent = new Intent(SelectAbsentStudentActivity.this, AbsenteeListActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            startActivity(intent);
            finish();
        });

        dialog.show();
    }

    private void saveAbsenteeRecord(ArrayList<String> absentRollNumbers) {
        SharedPreferences prefs = getSharedPreferences("AbsenteePrefs", MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        Gson gson = new Gson();
        String json = prefs.getString("absentee_records", null);
        Type type = new TypeToken<ArrayList<AbsenteeRecord>>() {}.getType();
        ArrayList<AbsenteeRecord> records = gson.fromJson(json, type);
        if (records == null) {
            records = new ArrayList<>();
        }
        records.add(new AbsenteeRecord(room, examDate, session, imageUri1.toString(), imageUri2.toString(), absentRollNumbers));
        String updatedJson = gson.toJson(records);
        editor.putString("absentee_records", updatedJson);
        editor.apply();
    }
}
