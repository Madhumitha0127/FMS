package com.example.mysample;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

public class DialogStudentCountActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_blank);  // Use a blank layout

        // Get values from intent
        int frontCount = getIntent().getIntExtra("front_count", 0);
        int backCount = getIntent().getIntExtra("back_count", 0);
        int totalCount = getIntent().getIntExtra("total_count", 0);
        String imageUri1String = getIntent().getStringExtra("image_uri_1");
        String imageUri2String = getIntent().getStringExtra("image_uri_2");
        String roomNumber = getIntent().getStringExtra("room_number");
        String examDate = getIntent().getStringExtra("exam_date");
        String session = getIntent().getStringExtra("session");

        // For now, assume 32 total assigned (you can pass this as intent extra if needed)
        int totalAssigned = 32;
        int absentCount = totalAssigned - totalCount;

        // Create custom dialog
        showStudentCountDialog(frontCount, backCount, totalCount, totalAssigned, absentCount,
                imageUri1String, imageUri2String, roomNumber, examDate, session);
    }

    private void showStudentCountDialog(int frontCount, int backCount, int totalCount,
                                         int totalAssigned, int absentCount,
                                         String imageUri1String, String imageUri2String,
                                         String roomNumber, String examDate, String session) {
        // Create AlertDialog
        AlertDialog.Builder builder = new AlertDialog.Builder(this, R.style.RoundedAlertDialog);
        
        // Inflate custom layout
        android.view.LayoutInflater inflater = android.view.LayoutInflater.from(this);
        android.view.View dialogView = inflater.inflate(R.layout.dialog_confirm_student_count, null);
        
        builder.setView(dialogView);
        builder.setCancelable(true);

        AlertDialog dialog = builder.create();

        // Set transparent background
        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            dialog.getWindow().setGravity(Gravity.CENTER);
        }

        // Update dialog content
        TextView tvPredicted = dialogView.findViewById(R.id.tvPredicted);
        tvPredicted.setText("ML predicted " + totalCount + " students from two images");

        TextView tvTotalAssigned = dialogView.findViewById(R.id.tvTotalAssigned);
        tvTotalAssigned.setText(String.valueOf(totalAssigned));

        TextView tvTotalPredicted = dialogView.findViewById(R.id.tvTotalPredicted);
        tvTotalPredicted.setText(String.valueOf(totalCount));

        TextView tvTotalAbsent = dialogView.findViewById(R.id.tvTotalAbsent);
        tvTotalAbsent.setText(String.valueOf(absentCount));

        // Update room, date, and session display
        TextView tvRoom = dialogView.findViewById(R.id.tvRoom);
        if (roomNumber != null) {
            tvRoom.setText(" " + roomNumber);
        }

        TextView tvDate = dialogView.findViewById(R.id.tvDate);
        if (examDate != null) {
            tvDate.setText(" " + examDate);
        }

        TextView tvSession = dialogView.findViewById(R.id.tvSession);
        if (session != null) {
            tvSession.setText(" " + session);
        }

        // Handle close button
        ImageView ivClose = dialogView.findViewById(R.id.ivClose);
        ivClose.setOnClickListener(v -> {
            dialog.dismiss();
            finish();
        });

        // Handle back button
        Button btnBack = dialogView.findViewById(R.id.btnBack);
        btnBack.setOnClickListener(v -> {
            dialog.dismiss();
            finish();
        });

        // Handle continue button
        Button btnContinue = dialogView.findViewById(R.id.btnContinue);
        btnContinue.setOnClickListener(v -> {
            dialog.dismiss();
            Intent intent = new Intent(DialogStudentCountActivity.this, SelectAbsentStudentActivity.class);
            intent.putExtra("absent_count", absentCount);
            intent.putExtra("image_uri_1", imageUri1String);
            intent.putExtra("image_uri_2", imageUri2String);
            intent.putExtra("room_number", roomNumber);
            intent.putExtra("room", roomNumber);
            intent.putExtra("exam_date", examDate);
            intent.putExtra("session", session);

            // Grant URI permissions
            if (imageUri1String != null) {
                grantUriPermission(getPackageName(), Uri.parse(imageUri1String), Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            if (imageUri2String != null) {
                grantUriPermission(getPackageName(), Uri.parse(imageUri2String), Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }

            startActivity(intent);
            finish();
        });

        dialog.show();
    }
}

