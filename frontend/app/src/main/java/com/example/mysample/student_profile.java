package com.example.mysample;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.api.ApiCallback;
import com.example.mysample.models.LoginResponse;
import com.example.mysample.network.ApiRepository;
import com.squareup.picasso.Picasso;

import java.io.File;

public class student_profile extends AppCompatActivity {

    private static final String TAG = "StudentProfile";
    private static final String PREFS_NAME = "StudentPrefs";
    private static final String API_BASE_URL = "http://10.41.253.146/findseat1/findseat/";

    private EditText profileName, profileEmail, profileDept;
    private TextView profileRoll, profileYear, editBtn;
    private ImageView backBtn, profileImage, uploadImageBtn;
    private LinearLayout viewSeat;
    private LinearLayout navHome, navProfile, navLogout;
    private boolean isEditMode = false;

    private ActivityResultLauncher<String> galleryLauncher;
    private Uri selectedImageUri = null;

    private ApiRepository apiRepository;
    private SharedPreferences sharedPreferences;
    private String studentRollNo = "";
    private String studentId = "";


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_profile);

        // Initialize SharedPreferences and Repository
        sharedPreferences = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        apiRepository = new ApiRepository(this);

        // Get roll number from SharedPreferences or Intent
        studentRollNo = sharedPreferences.getString("roll_no", "");
        studentId = sharedPreferences.getString("id", "");

        // CONNECT XML
        profileName = findViewById(R.id.profileName);
        profileEmail = findViewById(R.id.profileEmail);
        profileDept = findViewById(R.id.profileDept);
        profileRoll = findViewById(R.id.profileRoll);
        profileYear = findViewById(R.id.profileYear);
        profileImage = findViewById(R.id.profileImage);
        uploadImageBtn = findViewById(R.id.uploadImageBtn);

        backBtn = findViewById(R.id.backBtn);
        editBtn = findViewById(R.id.editBtn);
        viewSeat = findViewById(R.id.viewSeat);

        navHome = findViewById(R.id.navHome);
        navProfile = findViewById(R.id.navProfile);
        navLogout = findViewById(R.id.navLogout);

        setFieldsEditable(false);

        // Load student profile from server
        loadStudentProfile();

        // EDIT BUTTON CLICK
        editBtn.setOnClickListener(v -> {
            if (isEditMode) {
                saveProfileChanges();
            } else {
                enterEditMode();
            }
        });

        // PROFILE IMAGE CLICK
        uploadImageBtn.setOnClickListener(v -> {
            if (isEditMode) {
                galleryLauncher.launch("image/*");
            } else {
                Toast.makeText(this, "Click on Edit to change profile picture", Toast.LENGTH_SHORT).show();
            }
        });

        // Register for gallery result
        galleryLauncher = registerForActivityResult(
                new ActivityResultContracts.GetContent(),
                (Uri uri) -> {
                    if (uri != null) {
                        selectedImageUri = uri;
                        profileImage.setImageURI(uri);
                    }
                }
        );

        // BACK BUTTON
        backBtn.setOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());

        // VIEW MY SEAT
        viewSeat.setOnClickListener(v ->
                startActivity(new Intent(student_profile.this, StudentSearchActivity.class))
        );

        // HOME
        navHome.setOnClickListener(v -> {
            startActivity(new Intent(student_profile.this, StudentSearchActivity.class));
            finish();
        });

        // PROFILE CLICK -> SHOW TOAST
        navProfile.setOnClickListener(v ->
                Toast.makeText(student_profile.this, "You are already on the Profile page", Toast.LENGTH_SHORT).show()
        );

        // LOGOUT CLICK → OPEN CONFIRM DIALOG
        navLogout.setOnClickListener(v -> showLogoutDialog());
    }

    private void setFieldsEditable(boolean editable) {
        profileName.setEnabled(editable);
        profileEmail.setEnabled(editable);
        profileDept.setEnabled(editable);
    }

    private void enterEditMode() {
        isEditMode = true;
        editBtn.setText("Save");
        setFieldsEditable(true);
        selectedImageUri = null;
        Toast.makeText(this, "You can now edit your profile", Toast.LENGTH_SHORT).show();
    }

    private void saveProfileChanges() {
        String name = profileName.getText().toString().trim();
        String email = profileEmail.getText().toString().trim();
        String dept = profileDept.getText().toString().trim();
        String year = profileYear.getText().toString().trim();

        // Validate fields
        if (name.isEmpty() || email.isEmpty() || dept.isEmpty() || year.isEmpty()) {
            Toast.makeText(this, "All fields are required", Toast.LENGTH_SHORT).show();
            return;
        }

        isEditMode = false;
        editBtn.setText("Edit");
        setFieldsEditable(false);

        // Get existing image path
        String existingImage = sharedPreferences.getString("profile_image", "");

        // Call repository to update profile
        apiRepository.updateStudentProfile(
                Integer.parseInt(studentId),
                name,
                email,
                dept,
                year,
                existingImage,
                selectedImageUri != null ? getFileFromUri(selectedImageUri) : null,
                new ApiCallback<LoginResponse>() {
                    @Override
                    public void onSuccess(LoginResponse response) {
                        if (response.isSuccess()) {
                            // Update SharedPreferences
                            SharedPreferences.Editor editor = sharedPreferences.edit();
                            editor.putString("full_name", name);
                            editor.putString("email", email);
                            editor.putString("department", dept);
                            editor.putString("year", year);

                            // Update profile image if returned
                            if (response.getProfileImage() != null && !response.getProfileImage().isEmpty()) {
                                editor.putString("profile_image", response.getProfileImage());
                                editor.putLong("profile_image_version", System.currentTimeMillis());
                                loadProfileImage(response.getProfileImage());
                            }

                            editor.apply();
                            Toast.makeText(student_profile.this, "Profile updated successfully", Toast.LENGTH_SHORT).show();
                            selectedImageUri = null;
                        } else {
                            Toast.makeText(student_profile.this, response.getMessage(), Toast.LENGTH_SHORT).show();
                            isEditMode = true;
                            editBtn.setText("Save");
                            setFieldsEditable(true);
                        }
                    }

                    @Override
                    public void onError(String error) {
                        Toast.makeText(student_profile.this, "Error: " + error, Toast.LENGTH_SHORT).show();
                        isEditMode = true;
                        editBtn.setText("Save");
                        setFieldsEditable(true);
                    }
                }
        );
    }

    private void loadStudentProfile() {
        // Show cached data first
        displayCachedProfile();

        // Fetch fresh data from server
        apiRepository.getStudentProfile(studentRollNo, new ApiCallback<LoginResponse>() {
            @Override
            public void onSuccess(LoginResponse response) {
                if (response.isSuccess()) {
                    // Update SharedPreferences with fresh data
                    SharedPreferences.Editor editor = sharedPreferences.edit();
                    editor.putString("id", String.valueOf(response.getId()));
                    editor.putString("full_name", response.getFullName());
                    editor.putString("email", response.getEmail());
                    editor.putString("department", response.getDepartment());
                    editor.putString("year", response.getYear());
                    editor.putString("profile_image", response.getProfileImage());
                    editor.putLong("profile_image_version", System.currentTimeMillis());
                    editor.apply();

                    // Display the updated profile
                    displayCachedProfile();
                }
            }

            @Override
            public void onError(String error) {
                Toast.makeText(student_profile.this, "Could not load profile: " + error, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void displayCachedProfile() {
        String name = sharedPreferences.getString("full_name", "Not loaded");
        String email = sharedPreferences.getString("email", "Not loaded");
        String dept = sharedPreferences.getString("department", "Not loaded");
        String year = sharedPreferences.getString("year", "Not loaded");
        String roll = sharedPreferences.getString("roll_no", "N/A");
        String profileImagePath = sharedPreferences.getString("profile_image", "");

        profileName.setText(name);
        profileEmail.setText(email);
        profileDept.setText(dept);
        profileYear.setText(year);
        profileRoll.setText(roll);

        // Load profile image
        if (!profileImagePath.isEmpty()) {
            loadProfileImage(profileImagePath);
        }
    }

    private void loadProfileImage(String imagePath) {
        if (imagePath != null && !imagePath.isEmpty()) {
            String imageUrl = imagePath.startsWith("http") ? imagePath : API_BASE_URL + imagePath;
            Picasso.get()
                    .load(imageUrl)
                    .placeholder(R.drawable.baseline_account_circle_24)
                    .error(R.drawable.baseline_account_circle_24)
                    .into(profileImage);
        }
    }

    private File getFileFromUri(Uri uri) {
        try {
            java.io.InputStream inputStream = getContentResolver().openInputStream(uri);
            File file = new File(getCacheDir(), System.currentTimeMillis() + ".jpg");
            java.io.FileOutputStream outputStream = new java.io.FileOutputStream(file);

            byte[] buffer = new byte[1024];
            int bytesRead;
            while ((bytesRead = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, bytesRead);
            }

            outputStream.close();
            inputStream.close();
            return file;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    // --------------------------
    // SHOW LOGOUT DIALOG
    // --------------------------
    private void showLogoutDialog() {
        Dialog dialog = new Dialog(student_profile.this);
        dialog.setContentView(R.layout.activity_dialog_logout);

        // Make dialog full width and transparent rounded background
        dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));

        // BUTTONS INSIDE DIALOG
        Button btnYes = dialog.findViewById(R.id.btnYesLogout);
        Button btnCancel = dialog.findViewById(R.id.btnCancel);
        ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnYes.setOnClickListener(v -> {
            // Clear SharedPreferences
            sharedPreferences.edit().clear().apply();
            
            Intent i = new Intent(student_profile.this, student_login.class);
            startActivity(i);
            finish();
            dialog.dismiss();
        });

        btnCancel.setOnClickListener(v -> dialog.dismiss());
        closeBtn.setOnClickListener(v -> dialog.dismiss());

        dialog.show();
    }
}
