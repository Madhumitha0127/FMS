package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.text.InputType;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;
import android.util.Patterns;

import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.models.SignupRequest;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.api.ApiCallback;
import com.example.mysample.models.SignupResponse;

public class student_register extends AppCompatActivity {

    EditText etName, etRoll, etEmail, etPassword, etConfirmPassword;
    Spinner spDepartment, spYear;
    TextView showPass1, showPass2, tvLogin;
    Button btnCreateAccount;

    boolean passVisible1 = false;
    boolean passVisible2 = false;

    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_register);

        // INPUT FIELDS
        etName = findViewById(R.id.etName);
        etRoll = findViewById(R.id.etRoll);
        etEmail = findViewById(R.id.etEmail);
        etPassword = findViewById(R.id.etPassword);
        etConfirmPassword = findViewById(R.id.etConfirmPassword);

        // SPINNERS
        spDepartment = findViewById(R.id.spDepartment);
        spYear = findViewById(R.id.spYear);

        // SHOW / HIDE
        showPass1 = findViewById(R.id.showPass1);
        showPass2 = findViewById(R.id.showPass2);

        // BUTTON
        btnCreateAccount = findViewById(R.id.btnCreateAccount);

        // LOGIN TEXT
        tvLogin = findViewById(R.id.tvLogin);

        // -----------------------------------------------
        // TOGGLE PASSWORD 1 (SHOW / HIDE)
        // -----------------------------------------------
        showPass1.setOnClickListener(v -> {
            if (passVisible1) {
                etPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
                showPass1.setText("SHOW");
                passVisible1 = false;
            } else {
                etPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                showPass1.setText("HIDE");
                passVisible1 = true;
            }
            etPassword.setSelection(etPassword.getText().length());
        });

        // -----------------------------------------------
        // TOGGLE PASSWORD 2 (SHOW / HIDE)
        // -----------------------------------------------
        showPass2.setOnClickListener(v -> {
            if (passVisible2) {
                etConfirmPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
                showPass2.setText("SHOW");
                passVisible2 = false;
            } else {
                etConfirmPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                showPass2.setText("HIDE");
                passVisible2 = true;
            }
            etConfirmPassword.setSelection(etConfirmPassword.getText().length());
        });

        // -----------------------------------------------
        // CREATE ACCOUNT BUTTON CLICK
        // -----------------------------------------------
        btnCreateAccount.setOnClickListener(v -> {

            String name = etName.getText().toString().trim();
            String roll = etRoll.getText().toString().trim();
            String email = etEmail.getText().toString().trim();
            String pass = etPassword.getText().toString().trim();
            String confirm = etConfirmPassword.getText().toString().trim();
            String dept = spDepartment.getSelectedItem().toString();
            String year = spYear.getSelectedItem().toString();

            if (name.isEmpty() || roll.isEmpty() || email.isEmpty() ||
                    pass.isEmpty() || confirm.isEmpty() ||
                    dept.equals("Select Department") || year.equals("Select Year")) {

                Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
            }
            // Validate email format
            else if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
                etEmail.setError("Enter a valid email");
            }
            // Password must be at least 4 alphanumeric chars (digits or letters)
            else if (!pass.matches("[A-Za-z0-9]{4,}")) {
                etPassword.setError("Password must be at least 4 letters or numbers");
            }
            else if (!pass.equals(confirm)) {
                Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            }
            else {
                // Call API to register
                btnCreateAccount.setEnabled(false);
                callStudentSignup(name, roll, email, pass, dept, year);
            }
        });

        apiRepository = new ApiRepository();

        // -----------------------------------------------
        // LOGIN REDIRECT
        // -----------------------------------------------
        tvLogin.setOnClickListener(v ->
                startActivity(new Intent(student_register.this, student_login.class))
        );
    }

    private void callStudentSignup(String name, String roll, String email, String password, String dept, String year) {
        SignupRequest body = new SignupRequest();
        body.setName(name);
        body.setRollNo(roll);
        body.setEmail(email);
        body.setPassword(password);
        body.setDepartment(dept);
        body.setYear(year);

        apiRepository.studentSignup(body, new ApiCallback<SignupResponse>() {
            @Override
            public void onSuccess(SignupResponse resp) {
                btnCreateAccount.setEnabled(true);
                if (resp != null) {
                    Toast.makeText(student_register.this, resp.getMessage(), Toast.LENGTH_SHORT).show();
                    if (resp.isSuccess()) {
                        startActivity(new Intent(student_register.this, student_login.class));
                        finish();
                    }
                } else {
                    Toast.makeText(student_register.this, "Server error", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onError(String error) {
                btnCreateAccount.setEnabled(true);
                Toast.makeText(student_register.this, "Network error: " + (error != null ? error : "Unknown"), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
