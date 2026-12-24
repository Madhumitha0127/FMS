package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.text.Html;
import android.text.InputType;
import android.util.Log;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import android.util.Patterns;

import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.models.LoginResponse;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.api.ApiCallback;
import com.example.mysample.utils.SessionManager;

public class TeacherLogin extends AppCompatActivity {

    EditText editEmail, editPassword;
    TextView showPasswordText, forgotPassword, signUpNow;
    Button btnLogin;

    boolean isPasswordVisible = false;

    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_teacher_login);

        editEmail = findViewById(R.id.editEmail);
        editPassword = findViewById(R.id.editPassword);
        showPasswordText = findViewById(R.id.showPasswordText);
        forgotPassword = findViewById(R.id.forgotPassword);
        signUpNow = findViewById(R.id.signUpNow);
        btnLogin = findViewById(R.id.btnLogin);

        // PARTIAL COLOR TEXT
        signUpNow.setText(Html.fromHtml(
                "<font color='#000000'>New here? </font>" +
                        "<font color='#00A0FF'>Sign up now</font>"
        ));

        // SHOW / HIDE PASSWORD
        showPasswordText.setOnClickListener(v -> {
            if (isPasswordVisible) {
                editPassword.setInputType(InputType.TYPE_CLASS_TEXT |
                        InputType.TYPE_TEXT_VARIATION_PASSWORD);
                showPasswordText.setText("SHOW");
                isPasswordVisible = false;
            } else {
                editPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                showPasswordText.setText("HIDE");
                isPasswordVisible = true;
            }
            editPassword.setSelection(editPassword.getText().length());
        });

        // LOGIN BUTTON → use Retrofit to call teacher_login.php
        btnLogin.setOnClickListener(v -> {
            String email = editEmail.getText().toString().trim();
            String pass = editPassword.getText().toString().trim();

            if (email.isEmpty() || pass.isEmpty()) {
                Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
                return;
            }

            // Validate email format (only email field should be validated)
            if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
                editEmail.setError("Enter a valid email");
                return;
            }

            btnLogin.setEnabled(false);
            Toast.makeText(this, "Logging in...", Toast.LENGTH_SHORT).show();

            apiRepository.teacherLogin(email, pass, new ApiCallback<LoginResponse>() {
                @Override
                public void onSuccess(LoginResponse resp) {
                    btnLogin.setEnabled(true);
                    if (resp != null && resp.isSuccess()) {
                        LoginResponse.Teacher teacher = resp.getTeacher();
                        if (teacher != null) {
                            Log.d("TeacherLogin", "Login successful for: " + teacher.getName());
                            Log.d("TeacherLogin", "Email: " + teacher.getEmail());
                            Log.d("TeacherLogin", "Department: " + teacher.getDepartment());
                            Log.d("TeacherLogin", "Profile Image: " + teacher.getProfileImage());
                            
                            // ✅ IMPORTANT: Clear old session data BEFORE saving new login
                            // This prevents old user data from mixing with new login data
                            SessionManager sessionManager = new SessionManager(TeacherLogin.this);
                            sessionManager.clearOldSession();  // Clear old data first
                            
                            // Now save new faculty session
                            sessionManager.saveFacultySession(
                                teacher.getId(),
                                teacher.getName(),           // Faculty name for header
                                teacher.getEmail(),          // Faculty email for header
                                teacher.getDepartment(),
                                teacher.getProfileImage()
                            );
                            
                            Log.d("TeacherLogin", "Session saved successfully");
                        }
                        
                        Toast.makeText(TeacherLogin.this, "Login Successful", Toast.LENGTH_SHORT).show();
                        Intent intent = new Intent(TeacherLogin.this, Faculty_page.class);
                        startActivity(intent);
                        finish();
                    } else {
                        Toast.makeText(TeacherLogin.this, resp != null ? resp.getMessage() : "Server error", Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onError(String error) {
                    btnLogin.setEnabled(true);
                    Toast.makeText(TeacherLogin.this, "Network error: " + (error != null ? error : "Unknown"), Toast.LENGTH_SHORT).show();
                }
            });
        });

        apiRepository = new ApiRepository();

        // SIGNUP
        signUpNow.setOnClickListener(v ->
                startActivity(new Intent(TeacherLogin.this, teacher_signup.class))
        );

        // FORGOT PASSWORD
        forgotPassword.setOnClickListener(v ->
                startActivity(new Intent(TeacherLogin.this, ForgotPassword.class))
        );
    }
}
