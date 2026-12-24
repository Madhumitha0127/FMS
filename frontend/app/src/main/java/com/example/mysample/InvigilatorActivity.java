package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.example.mysample.network.ApiClient;
import com.example.mysample.utils.SessionManager;
import com.squareup.picasso.Picasso;

public class InvigilatorActivity extends AppCompatActivity {

    private ImageView profileIcon;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.invigilator_activity);

        // ===== LOAD FACULTY HEADER =====
        SessionManager sessionManager = new SessionManager(this);
        TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
        adminEmail.setText(sessionManager.getFacultyEmail());

        Button btnBack = findViewById(R.id.btnBack);
        btnBack.setOnClickListener(v -> finish());

        // Setup bottom navigation listeners
        setupBottomNavigation();

        // Setup profile icon click listener and load profile image
        profileIcon = findViewById(R.id.profileIcon);
        loadProfileIcon();
        profileIcon.setOnClickListener(v -> {
            Intent intent = new Intent(InvigilatorActivity.this, FacultyProfileActivity.class);
            startActivity(intent);
        });

        GridLayout roomGrid = findViewById(R.id.roomGrid);
        for (int i = 0; i < roomGrid.getChildCount(); i++) {
            View child = roomGrid.getChildAt(i);
            if (child instanceof TextView) {
                child.setOnClickListener(v -> {
                    String roomNum = ((TextView) v).getText().toString();
                    Intent intent = new Intent(InvigilatorActivity.this, MLAttendanceActivity.class);
                    intent.putExtra("room_number", roomNum);
                    startActivity(intent);
                });
            }
        }
    }

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.navHome);
        LinearLayout navProfile = findViewById(R.id.navProfile);
        LinearLayout navLogout = findViewById(R.id.navLogout);

        navHome.setOnClickListener(v -> {
            Intent intent = new Intent(InvigilatorActivity.this, Faculty_page.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(intent);
            finish();
        });

        navProfile.setOnClickListener(v -> {
            Intent intent = new Intent(InvigilatorActivity.this, FacultyProfileActivity.class);
            startActivity(intent);
        });

        navLogout.setOnClickListener(v -> showLogoutDialog());
    }

    private void showLogoutDialog() {
        final android.app.Dialog dialog = new android.app.Dialog(this);
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.activity_dialog_logout);

        android.widget.Button btnYesLogout = dialog.findViewById(R.id.btnYesLogout);
        android.widget.Button btnCancel = dialog.findViewById(R.id.btnCancel);
        android.widget.ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        closeBtn.setOnClickListener(v -> dialog.dismiss());

        btnYesLogout.setOnClickListener(v -> {
            dialog.dismiss();
            // Clear faculty session
            SessionManager sessionManager = new SessionManager(InvigilatorActivity.this);
            sessionManager.logout();
            
            android.widget.Toast.makeText(getApplicationContext(), "Logout Successful", android.widget.Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(InvigilatorActivity.this, RoleSelectActivity.class);
            startActivity(intent);
            finish();
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            dialog.getWindow().setLayout(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT);
            dialog.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
            dialog.getWindow().setGravity(android.view.Gravity.CENTER);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        SessionManager sessionManager = new SessionManager(this);
        TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
        adminEmail.setText(sessionManager.getFacultyEmail());
        loadProfileIcon();
    }

    private void loadProfileIcon() {
        SessionManager sessionManager = new SessionManager(this);
        String profileImagePath = sessionManager.getProfileImage();
        if (profileImagePath != null && !profileImagePath.isEmpty()) {
            String imageUrl = profileImagePath.startsWith("http")
                    ? profileImagePath
                    : ApiClient.BASE_URL + "../" + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            String cacheBusted = imageUrl + "?v=" + System.currentTimeMillis();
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
