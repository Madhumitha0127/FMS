package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.text.InputType;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import android.util.Patterns;

import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.models.SignupRequest;
import com.example.mysample.models.SignupResponse;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.api.ApiCallback;

public class teacher_signup extends AppCompatActivity {

    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_teacher_signup);

        EditText fullName = findViewById(R.id.editName);
        EditText email = findViewById(R.id.editEmail);
        EditText password = findViewById(R.id.editPassword);
        EditText confirmPassword = findViewById(R.id.editConfirmPassword);

        TextView showPwd1 = findViewById(R.id.showPassword1);
        TextView showPwd2 = findViewById(R.id.showPassword2);
        Button btnSignUp = findViewById(R.id.btnCreateAccount);
        TextView loginText = findViewById(R.id.loginText);

        showPwd1.setOnClickListener(v -> {
            if (password.getInputType() ==
                    (InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD)) {

                password.setInputType(InputType.TYPE_CLASS_TEXT |
                        InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                showPwd1.setText("HIDE");

            } else {
                password.setInputType(InputType.TYPE_CLASS_TEXT |
                        InputType.TYPE_TEXT_VARIATION_PASSWORD);
                showPwd1.setText("SHOW");
            }
            password.setSelection(password.getText().length());
        });

        showPwd2.setOnClickListener(v -> {
            if (confirmPassword.getInputType() ==
                    (InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD)) {

                confirmPassword.setInputType(InputType.TYPE_CLASS_TEXT |
                        InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                showPwd2.setText("HIDE");

            } else {
                confirmPassword.setInputType(InputType.TYPE_CLASS_TEXT |
                        InputType.TYPE_TEXT_VARIATION_PASSWORD);
                showPwd2.setText("SHOW");
            }
            confirmPassword.setSelection(confirmPassword.getText().length());
        });

        btnSignUp.setOnClickListener(v -> {
            String name = fullName.getText().toString().trim();
            String emailStr = email.getText().toString().trim();
            String pwd = password.getText().toString().trim();
            String confirmPwd = confirmPassword.getText().toString().trim();

            if (name.isEmpty()) {
                fullName.setError("Enter full name");
                return;
            }
            if (emailStr.isEmpty()) {
                email.setError("Enter email");
                return;
            }
            // Validate email format
            if (!Patterns.EMAIL_ADDRESS.matcher(emailStr).matches()) {
                email.setError("Enter a valid email");
                return;
            }
            if (pwd.isEmpty()) {
                password.setError("Enter password");
                return;
            }
            // Password must be at least 4 characters (letters/numbers) per requirement
            if (!pwd.matches("[A-Za-z0-9]{4,}")) {
                password.setError("Password must be at least 4 letters or numbers");
                return;
            }
            if (!pwd.equals(confirmPwd)) {
                confirmPassword.setError("Passwords do not match");
                return;
            }

            // Try to read department field if present in layout, otherwise set default
            int deptId = getResources().getIdentifier("editDepartment", "id", getPackageName());
            String department = "General";
            if (deptId != 0) {
                EditText deptView = findViewById(deptId);
                if (deptView != null) department = deptView.getText().toString().trim();
            }

            btnSignUp.setEnabled(false);
            SignupRequest body = new SignupRequest();
            body.setName(name);
            body.setDepartment(department);
            body.setEmail(emailStr);
            body.setPassword(pwd);

            apiRepository.teacherSignup(body, new ApiCallback<SignupResponse>() {
                @Override
                public void onSuccess(SignupResponse resp) {
                    btnSignUp.setEnabled(true);
                    if (resp != null) {
                        Toast.makeText(teacher_signup.this, resp.getMessage(), Toast.LENGTH_SHORT).show();
                        if (resp.isSuccess()) {
                            startActivity(new Intent(teacher_signup.this, TeacherLogin.class));
                            finish();
                        }
                    } else {
                        Toast.makeText(teacher_signup.this, "Server error", Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onError(String error) {
                    btnSignUp.setEnabled(true);
                    Toast.makeText(teacher_signup.this, "Network error: " + (error != null ? error : "Unknown"), Toast.LENGTH_SHORT).show();
                }
            });

        });

        apiRepository = new ApiRepository();

        loginText.setOnClickListener(v -> {
            Intent i = new Intent(teacher_signup.this, TeacherLogin.class);
            startActivity(i);
            finish();
        });
    }
}
