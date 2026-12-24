package com.example.mysample;

import android.os.Bundle;
import android.text.method.PasswordTransformationMethod;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.models.ForgotPasswordRequest;
import com.example.mysample.models.LoginResponse;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.api.ApiCallback;

public class ForgotPassword extends AppCompatActivity {

    EditText email, newPassword;
    Button resetBtn;
    TextView showHide;
    ImageView backBtn;
    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        email = findViewById(R.id.email);
        newPassword = findViewById(R.id.newPassword);
        resetBtn = findViewById(R.id.resetBtn);
        showHide = findViewById(R.id.showHide);
        backBtn = findViewById(R.id.backBtn);

        apiRepository = new ApiRepository();

        resetBtn.setOnClickListener(v -> {
            String mail = email.getText().toString().trim();
            String pass = newPassword.getText().toString().trim();

            if (mail.isEmpty() || pass.isEmpty()) {
                Toast.makeText(this, "All fields are required", Toast.LENGTH_SHORT).show();
                return;
            }

            resetBtn.setEnabled(false);
            ForgotPasswordRequest request = new ForgotPasswordRequest(mail, pass);

            apiRepository.studentForgotPassword(request, new ApiCallback<LoginResponse>() {
                @Override
                public void onSuccess(LoginResponse resp) {
                    resetBtn.setEnabled(true);
                    if (resp != null) {
                        Toast.makeText(ForgotPassword.this, resp.getMessage(), Toast.LENGTH_SHORT).show();
                        if (resp.isSuccess()) finish();
                    } else {
                        Toast.makeText(ForgotPassword.this, "Server error", Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onError(String error) {
                    resetBtn.setEnabled(true);
                    Toast.makeText(ForgotPassword.this, "Network error: " + (error != null ? error : "Unknown"), Toast.LENGTH_SHORT).show();
                }
            });
        });


        showHide.setOnClickListener(v -> {
            if (newPassword.getTransformationMethod() == null) {
                newPassword.setTransformationMethod(new PasswordTransformationMethod());
                showHide.setText("SHOW");
            } else {
                newPassword.setTransformationMethod(null);
                showHide.setText("HIDE");
            }
        });

        backBtn.setOnClickListener(v -> {
            finish();
        });
    }
}
