package com.example.mysample;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import com.squareup.picasso.Picasso;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.network.ApiRepository.ResponseCallback;
import com.example.mysample.utils.SessionManager;  // ✅ Import SessionManager

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;

public class FacultyProfileActivity extends AppCompatActivity {

    private EditText profileName, profileEmail, profileDept;
    private TextView editBtn;
    private ImageView profileImage;
    private boolean isEditMode = false;
    private ApiRepository apiRepository;
    private Uri selectedImageUri = null;
    private ActivityResultLauncher<String> imagePickerLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_faculty_profile);

        profileName = findViewById(R.id.profileName);
        profileEmail = findViewById(R.id.profileEmail);
        profileDept = findViewById(R.id.profileDept);
        editBtn = findViewById(R.id.editBtn);
        profileImage = findViewById(R.id.profileImage);
        ImageView backBtn = findViewById(R.id.backBtn);

        // Setup image picker launcher
        imagePickerLauncher = registerForActivityResult(
                new ActivityResultContracts.GetContent(),
                uri -> {
                    if (uri != null) {
                        selectedImageUri = uri;
                        profileImage.setImageURI(uri);
                        Toast.makeText(this, "Image selected. Click Save to upload.", Toast.LENGTH_SHORT).show();
                    }
                }
        );

        LinearLayout uploadData = findViewById(R.id.uploadData);
        LinearLayout forgotPasswordButton = findViewById(R.id.forgotPasswordButton);
        LinearLayout navHome = findViewById(R.id.navHome);
        LinearLayout navProfile = findViewById(R.id.navProfile);
        LinearLayout navLogout = findViewById(R.id.navLogout);

        backBtn.setOnClickListener(v -> finish());

        editBtn.setOnClickListener(v -> toggleEditMode());

        uploadData.setOnClickListener(v -> {
            Intent intent = new Intent(this, GenerateSeatsActivity.class);
            startActivity(intent);
        });

        forgotPasswordButton.setOnClickListener(v -> {
            Intent intent = new Intent(this, ForgotPassword.class);
            startActivity(intent);
        });

        navHome.setOnClickListener(v -> {
            startActivity(new Intent(this, Faculty_page.class));
            finish();
        });

        navProfile.setOnClickListener(v -> Toast.makeText(this, "Already on Profile", Toast.LENGTH_SHORT).show());

        navLogout.setOnClickListener(v -> showLogoutDialog());

        // Init API repo
        apiRepository = new ApiRepository(this);

        // ✅ Load saved profile from SessionManager (unified source)
        SessionManager sessionManager = new SessionManager(this);
        String name = sessionManager.getFacultyName();
        String email = sessionManager.getFacultyEmail();
        String dept = sessionManager.getDepartment();
        String profileImagePath = sessionManager.getProfileImage();

        if (!name.isEmpty()) profileName.setText(name);
        if (!email.isEmpty()) profileEmail.setText(email);
        if (!dept.isEmpty()) profileDept.setText(dept);

        if (!profileImagePath.isEmpty()) {
            // ApiClient.BASE_URL = "http://10.91.131.146/findseat1/findseat/api/"
            // We need: "http://10.91.131.146/findseat1/findseat/"
            String baseUrl = com.example.mysample.network.ApiClient.BASE_URL
                    .replace("/api/", "/")
                    .replace("/api", "/");
            
            String imageUrl = profileImagePath.startsWith("http") ? profileImagePath : baseUrl + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            long version = System.currentTimeMillis();
            String cacheBusted = imageUrl + "?v=" + version;
            Picasso.get().load(cacheBusted).into(profileImage);
        }

        // Click profile image to pick new image in edit mode
        profileImage.setOnClickListener(v -> {
            if (isEditMode) {
                imagePickerLauncher.launch("image/*");
            }
        });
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
            // ✅ Clear session using SessionManager
            SessionManager sessionManager = new SessionManager(FacultyProfileActivity.this);
            sessionManager.logout();
            Toast.makeText(getApplicationContext(), "Logout Successful", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(FacultyProfileActivity.this, RoleSelectActivity.class);
            startActivity(intent);
            finish();
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            dialog.getWindow().setGravity(Gravity.CENTER);
        }
    }

    private void toggleEditMode() {
        isEditMode = !isEditMode;
        profileName.setEnabled(isEditMode);
        profileEmail.setEnabled(isEditMode);
        profileDept.setEnabled(isEditMode);

        if (isEditMode) {
            editBtn.setText("Save");
            Toast.makeText(this, "Edit mode enabled. Click on image to change it.", Toast.LENGTH_SHORT).show();
        } else {
            editBtn.setText("Edit");
            // Save profile data first
            String newName = profileName.getText().toString().trim();
            String newEmail = profileEmail.getText().toString().trim();
            String newDept = profileDept.getText().toString().trim();

            // ✅ Get teacher ID from SessionManager
            SessionManager sessionManager = new SessionManager(this);
            int teacherId = Integer.parseInt(sessionManager.getFacultyId());

            if (teacherId == -1) {
                Toast.makeText(this, "Teacher ID not found. Please login again.", Toast.LENGTH_SHORT).show();
                return;
            }

            Toast.makeText(this, "Saving profile...", Toast.LENGTH_SHORT).show();

            // If image was selected, upload it separately
            if (selectedImageUri != null) {
                uploadProfileImage(teacherId, newName, newEmail, newDept);
            } else {
                // Just update profile without image
                updateProfileWithoutImage(teacherId, newName, newEmail, newDept);
            }
        }
    }

    private void uploadProfileImage(int teacherId, String newName, String newEmail, String newDept) {
        apiRepository.uploadProfileImage(teacherId, selectedImageUri, new ResponseCallback() {
            @Override
            public void onSuccess(String message) {
                selectedImageUri = null;
                
                // Get the updated image path from SharedPreferences (saved by ApiRepository)
                android.content.SharedPreferences prefs = getSharedPreferences("FacultyPrefs", MODE_PRIVATE);
                String imagePath = prefs.getString("profile_image", "");

                // Update SessionManager with complete profile data including new image
                SessionManager sessionManager = new SessionManager(FacultyProfileActivity.this);
                sessionManager.saveFacultySession(String.valueOf(teacherId), newName, newEmail, newDept, imagePath);

                runOnUiThread(() -> {
                    Toast.makeText(FacultyProfileActivity.this, "Profile image updated successfully", Toast.LENGTH_SHORT).show();
                    
                    // Load the image immediately
                    if (!imagePath.isEmpty()) {
                        // ApiClient.BASE_URL = "http://10.91.131.146/findseat1/findseat/api/"
                        // We need: "http://10.91.131.146/findseat1/findseat/"
                        String baseUrl = com.example.mysample.network.ApiClient.BASE_URL
                                .replace("/api/", "/")
                                .replace("/api", "/");
                        
                        String imageUrl = imagePath.startsWith("http") ? imagePath : baseUrl + imagePath;
                        try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
                        long version = System.currentTimeMillis();
                        String cacheBusted = imageUrl + "?v=" + version;
                        Picasso.get().load(cacheBusted).into(profileImage);
                    }
                    
                    // Also fetch fresh data from server to sync everything
                    String emailForFetch = newEmail.isEmpty() ? sessionManager.getFacultyEmail() : newEmail;
                    if (!emailForFetch.isEmpty()) {
                        apiRepository.getFacultyProfile(emailForFetch, new ResponseCallback() {
                            @Override
                            public void onSuccess(String msg) {
                                // Data synced from server
                            }

                            @Override
                            public void onError(String error) {
                                // Silently fail - image is already updated
                            }
                        });
                    }
                });
            }

            @Override
            public void onError(String error) {
                runOnUiThread(() -> Toast.makeText(FacultyProfileActivity.this, "Image upload failed: " + error, Toast.LENGTH_SHORT).show());
            }
        });
    }

    private void updateProfileWithoutImage(int teacherId, String newName, String newEmail, String newDept) {
        apiRepository.updateFacultyProfile(teacherId, newName, newEmail, newDept, null, new ResponseCallback() {
            @Override
            public void onSuccess(String message) {
                // ✅ Update profile data via SessionManager
                SessionManager sessionManager = new SessionManager(FacultyProfileActivity.this);
                sessionManager.saveFacultySession(String.valueOf(teacherId), newName, newEmail, newDept, sessionManager.getProfileImage());

                runOnUiThread(() -> Toast.makeText(FacultyProfileActivity.this, "Profile updated successfully", Toast.LENGTH_SHORT).show());
            }

            @Override
            public void onError(String error) {
                runOnUiThread(() -> Toast.makeText(FacultyProfileActivity.this, "Save failed: " + error, Toast.LENGTH_SHORT).show());
            }
        });
    }
}
