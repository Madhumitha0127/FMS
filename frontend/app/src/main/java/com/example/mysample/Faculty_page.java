package com.example.mysample;

import android.app.DatePickerDialog;
import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import com.squareup.picasso.Picasso;
import com.example.mysample.utils.SessionManager;  // ✅ Import SessionManager

import java.util.Calendar;

public class Faculty_page extends AppCompatActivity {

    EditText examDateField;
    Spinner sessionSpinner;
    LinearLayout viewCsvButton, btnSelectRoom, btnViewAbsentee;
    ImageView profileIcon;
    TextView adminWelcomeText, adminEmail;
    LinearLayout navHome, navProfile, navLogout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_faculty_page);

        // ------------------ FIND VIEWS ------------------
        examDateField = findViewById(R.id.examDateField);
        sessionSpinner = findViewById(R.id.sessionSpinner);
        viewCsvButton = findViewById(R.id.viewCsvButton);
        btnSelectRoom = findViewById(R.id.btnSelectRoom);
        btnViewAbsentee = findViewById(R.id.btnViewAbsentee);
        profileIcon = findViewById(R.id.profileIcon);
        adminWelcomeText = findViewById(R.id.adminWelcomeText);
        adminEmail = findViewById(R.id.adminEmail);

        navHome = findViewById(R.id.navHome);
        navProfile = findViewById(R.id.navProfile);
        navLogout = findViewById(R.id.navLogout);

        // ✅ Load faculty data from SessionManager (unified source)
        SessionManager sessionManager = new SessionManager(this);
        String facultyName = sessionManager.getFacultyName();
        String facultyEmail = sessionManager.getFacultyEmail();
        String profileImagePath = sessionManager.getProfileImage();

        // Update welcome text with actual faculty name
        adminWelcomeText.setText("Welcome, " + facultyName);
        adminEmail.setText(facultyEmail);

        // Load and display profile image (force-refresh cache)
        if (!profileImagePath.isEmpty()) {
            String imageUrl = profileImagePath.startsWith("http") ? profileImagePath : com.example.mysample.network.ApiClient.BASE_URL + "../" + profileImagePath;
            try {
                Picasso.get().invalidate(imageUrl);
            } catch (Exception ignored) {}
            // Configure profile icon view and load image from prefs
            profileIcon.setScaleType(android.widget.ImageView.ScaleType.CENTER_CROP);
            profileIcon.setAdjustViewBounds(true);
            loadProfileIconFromPrefs();
        }

        // ------------------ SESSION SPINNER ------------------
        String[] sessions = {"Choose session", "FN", "AN"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, R.layout.spinner_item, sessions);
        adapter.setDropDownViewResource(R.layout.spinner_dropdown_item);
        sessionSpinner.setAdapter(adapter);

        // ------------------ DATE PICKER ------------------
        examDateField.setOnClickListener(v -> openDatePicker());

        // ------------------ GO TO GENERATE SEATS ------------------
        viewCsvButton.setOnClickListener(v -> {
            // require both exam date and a session selection before navigating
            String examDate = examDateField.getText().toString().trim();
            int sessionPos = sessionSpinner.getSelectedItemPosition();

            if (examDate.isEmpty()) {
                Toast.makeText(Faculty_page.this, "Please select exam date", Toast.LENGTH_SHORT).show();
                return;
            }

            // sessionPos == 0 is assumed to be the placeholder 'Choose session'
            if (sessionPos == 0) {
                Toast.makeText(Faculty_page.this, "Please select session", Toast.LENGTH_SHORT).show();
                return;
            }

            Intent i = new Intent(Faculty_page.this, GenerateSeatsActivity.class);
            String session = sessionSpinner.getSelectedItem() != null ? sessionSpinner.getSelectedItem().toString() : "";
            i.putExtra("exam_date", examDate);
            i.putExtra("session", session);
            startActivity(i);
        });

        // ------------------ GO TO INVIGILATOR (SELECT ROOM) ------------------
        btnSelectRoom.setOnClickListener(v -> {
            Intent intent = new Intent(Faculty_page.this, InvigilatorActivity.class);
            startActivity(intent);
        });

        // ------------------ GO TO ABSENTEE LIST ------------------
        btnViewAbsentee.setOnClickListener(v -> {
            Intent intent = new Intent(Faculty_page.this, AbsenteeListActivity.class);
            startActivity(intent);
        });

        // ------------------ GO TO PROFILE ------------------
        profileIcon.setOnClickListener(v -> {
            Intent i = new Intent(Faculty_page.this, FacultyProfileActivity.class);
            startActivity(i);
        });

        navProfile.setOnClickListener(v -> {
            Intent i = new Intent(Faculty_page.this, FacultyProfileActivity.class);
            startActivity(i);
        });

        // ------------------ BOTTOM NAVIGATION ------------------
        navHome.setOnClickListener(v ->
                Toast.makeText(this, "Already on Home", Toast.LENGTH_SHORT).show()
        );

        navLogout.setOnClickListener(v -> showLogoutDialog());
    }

    @Override
    protected void onResume() {
        super.onResume();
        // ✅ Reload faculty data when returning to this activity (in case profile was updated)
        SessionManager sessionManager = new SessionManager(this);
        String facultyName = sessionManager.getFacultyName();
        String facultyEmail = sessionManager.getFacultyEmail();
        adminWelcomeText.setText("Welcome, " + facultyName);
        adminEmail.setText(facultyEmail);
        // Reload profile icon in case it changed
        loadProfileIconFromPrefs();
    }

    private void showLogoutDialog() {
        final Dialog dialog = new Dialog(this);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.activity_dialog_logout);

        Button btnYesLogout = dialog.findViewById(R.id.btnYesLogout);
        Button btnCancel = dialog.findViewById(R.id.btnCancel);
        ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        closeBtn.setOnClickListener(v -> dialog.dismiss());

        btnYesLogout.setOnClickListener(v -> {
            dialog.dismiss();
            Toast.makeText(getApplicationContext(), "Logout Successful", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(Faculty_page.this, RoleSelectActivity.class);
            startActivity(intent);
            finish();
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.WRAP_CONTENT);
            dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            dialog.getWindow().setGravity(Gravity.CENTER);
        }
    }

    // ------------------ DATE PICKER FUNCTION ------------------
    private void openDatePicker() {
        Calendar c = Calendar.getInstance();

        DatePickerDialog dp = new DatePickerDialog(
                this,
                (datePicker, year, month, day) ->
                        examDateField.setText(day + "/" + (month + 1) + "/" + year),
                c.get(Calendar.YEAR),
                c.get(Calendar.MONTH),
                c.get(Calendar.DAY_OF_MONTH)
        );

        dp.show();
    }

    // Helper to load profile icon from SharedPreferences with cache-busting
    private void loadProfileIconFromPrefs() {
        SharedPreferences prefs = getSharedPreferences("FacultyPrefs", MODE_PRIVATE);
        String profileImagePath = prefs.getString("profile_image", "");
        if (profileImagePath != null && !profileImagePath.isEmpty()) {
            String imageUrl = profileImagePath.startsWith("http") ? profileImagePath : com.example.mysample.network.ApiClient.BASE_URL + "../" + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            long version = System.currentTimeMillis();
            String cacheBusted = imageUrl + "?v=" + version;
            Picasso.get()
                    .load(cacheBusted)
                    .placeholder(R.drawable.baseline_account_circle_24)
                    .error(R.drawable.baseline_account_circle_24)
                    .fit()
                    .centerCrop()
                    .into(profileIcon);
        } else {
            profileIcon.setImageResource(R.drawable.baseline_account_circle_24);
        }
    }
}
