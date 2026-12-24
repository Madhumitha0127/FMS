package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.text.method.PasswordTransformationMethod;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.models.LoginRequest;
import com.example.mysample.models.LoginResponse;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.api.ApiCallback;

public class student_login extends AppCompatActivity {

    private static final String PREFS_NAME = "StudentPrefs";

    EditText etRoll, etPassword;
    Button btnLogin;
    TextView tvForgot, tvSignup, showPassword;

    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_login);

        etRoll = findViewById(R.id.etRoll);
        etPassword = findViewById(R.id.etPassword);
        btnLogin = findViewById(R.id.btnLogin);
        tvForgot = findViewById(R.id.tvForgot);
        tvSignup = findViewById(R.id.tvSignup);
        showPassword = findViewById(R.id.showPassword);

        // Login button with API integration
        btnLogin.setOnClickListener(v -> {
            String roll = etRoll.getText().toString().trim();
            String pass = etPassword.getText().toString().trim();

            if (roll.isEmpty() || pass.isEmpty()) {
                Toast.makeText(this, "All fields required", Toast.LENGTH_SHORT).show();
                return;
            }

            btnLogin.setEnabled(false);
            Toast.makeText(this, "Logging in...", Toast.LENGTH_SHORT).show();

            // Call API
            callStudentLogin(roll, pass);
        });

        apiRepository = new ApiRepository();

        // Show/Hide password
        showPassword.setOnClickListener(v -> {
            if (etPassword.getTransformationMethod() == null) {
                etPassword.setTransformationMethod(new PasswordTransformationMethod());
                showPassword.setText("SHOW");
            } else {
                etPassword.setTransformationMethod(null);
                showPassword.setText("HIDE");
            }
        });

        // Go to forgot password
        tvForgot.setOnClickListener(v -> {
            Intent intent = new Intent(student_login.this, ForgotPassword.class);
            startActivity(intent);
        });

        // Go to signup
        tvSignup.setOnClickListener(v -> {
            Intent intent = new Intent(student_login.this, student_register.class);
            startActivity(intent);
        });
    }

    private void callStudentLogin(String roll, String password) {
        LoginRequest request = new LoginRequest();
        request.setRollNo(roll);
        request.setPassword(password);
        apiRepository.studentLogin(roll, password, new ApiCallback<LoginResponse>() {
            @Override
            public void onSuccess(LoginResponse resp) {
                btnLogin.setEnabled(true);
                if (resp != null && resp.isSuccess()) {
                                        // Save student data to SharedPreferences
                                        SharedPreferences sharedPreferences = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
                                        SharedPreferences.Editor editor = sharedPreferences.edit();
                    
                                        if (resp.getStudent() != null) {
                                            editor.putString("id", resp.getStudent().getId());
                                            editor.putString("roll_no", resp.getStudent().getRollNo());
                                            editor.putString("full_name", resp.getStudent().getName());
                                            editor.putString("email", resp.getStudent().getEmail());
                                            editor.putString("department", resp.getStudent().getDepartment());
                                            editor.putString("year", resp.getStudent().getYear());
                                            if (resp.getStudent().getProfileImage() != null) {
                                                editor.putString("profile_image", resp.getStudent().getProfileImage());
                                            }
                                        }
                                        editor.apply();

                    Toast.makeText(student_login.this, "Login successful", Toast.LENGTH_SHORT).show();
                    Intent intent = new Intent(student_login.this, StudentSearchActivity.class);
                    startActivity(intent);
                    finish();
                } else {
                    Toast.makeText(student_login.this, resp != null ? resp.getMessage() : "Server error", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onError(String error) {
                btnLogin.setEnabled(true);
                Toast.makeText(student_login.this, "Network error: " + (error != null ? error : "Unknown"), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
