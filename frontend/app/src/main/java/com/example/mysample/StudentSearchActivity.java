package com.example.mysample;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import com.squareup.picasso.Picasso;

public class StudentSearchActivity extends AppCompatActivity {

    LinearLayout navHome, navProfile, navLogout;
    ImageView profileIcon, searchBtn;
    EditText rollInput;
    android.widget.TextView studentName, studentEmail;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_search);

        navHome = findViewById(R.id.navHome);
        navProfile = findViewById(R.id.navProfile);
        navLogout = findViewById(R.id.navLogout);
        profileIcon = findViewById(R.id.profileIcon);
        searchBtn = findViewById(R.id.searchBtn);
        rollInput = findViewById(R.id.rollInput);
        studentName = findViewById(R.id.studentName);
        studentEmail = findViewById(R.id.studentEmail);

        // configure profile icon and load saved image and header info
        profileIcon.setScaleType(ImageView.ScaleType.CENTER_CROP);
        profileIcon.setAdjustViewBounds(true);
        loadProfileIconFromPrefs();
        loadHeaderInfoFromPrefs();

        navHome.setOnClickListener(v -> {
            Toast.makeText(StudentSearchActivity.this, "Already on Home", Toast.LENGTH_SHORT).show();
        });

        navProfile.setOnClickListener(v -> {
            Intent intent = new Intent(StudentSearchActivity.this, student_profile.class);
            startActivity(intent);
        });

        profileIcon.setOnClickListener(v -> {
            Intent intent = new Intent(StudentSearchActivity.this, student_profile.class);
            startActivity(intent);
        });

        navLogout.setOnClickListener(v -> {
            showLogoutDialog();
        });

        searchBtn.setOnClickListener(v -> {
            String roll = rollInput.getText() != null ? rollInput.getText().toString().trim() : "";
            if (roll.isEmpty()) {
                Toast.makeText(StudentSearchActivity.this, "Please enter register/roll number", Toast.LENGTH_SHORT).show();
                return;
            }
            Intent intent = new Intent(StudentSearchActivity.this, StudentResultShowActivity.class);
            intent.putExtra("roll", roll);
            startActivity(intent);
            overridePendingTransition(0, 0);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        // reload profile icon in case it changed
        loadProfileIconFromPrefs();
        loadHeaderInfoFromPrefs();
    }

    // Load profile icon from StudentPrefs with cache-busting
    private void loadProfileIconFromPrefs() {
        SharedPreferences prefs = getSharedPreferences("StudentPrefs", MODE_PRIVATE);
        String profileImagePath = prefs.getString("profile_image", "");
        if (profileImagePath != null && !profileImagePath.isEmpty()) {
            // Extract base URL from ApiClient.BASE_URL
            // ApiClient.BASE_URL = "http://10.217.171.146/findseat1/findseat/api/"
            // We need: "http://10.217.171.146/findseat1/"
            String baseUrl = com.example.mysample.network.ApiClient.BASE_URL
                    .replace("/findseat/api/", "/")
                    .replace("/findseat/api", "/");
            
            String imageUrl = profileImagePath.startsWith("http") ? profileImagePath : baseUrl + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            long version = prefs.getLong("profile_image_version", System.currentTimeMillis());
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

    private void loadHeaderInfoFromPrefs() {
        SharedPreferences prefs = getSharedPreferences("StudentPrefs", MODE_PRIVATE);
        String email = prefs.getString("email", "");
        // Always show static welcome text; display email below
        studentName.setText(getString(R.string.welcome));
        if (email != null && !email.isEmpty()) studentEmail.setText(email);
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
            Intent intent = new Intent(StudentSearchActivity.this, RoleSelectActivity.class);
            startActivity(intent);
            overridePendingTransition(0, 0);
            finish();
        });

        dialog.show();
        dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.WRAP_CONTENT);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        dialog.getWindow().setGravity(Gravity.CENTER);
    }
}
