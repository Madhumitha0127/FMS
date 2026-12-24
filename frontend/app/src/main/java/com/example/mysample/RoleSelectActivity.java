package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.widget.LinearLayout;

import androidx.appcompat.app.AppCompatActivity;

public class RoleSelectActivity extends AppCompatActivity {

    LinearLayout teacherCard, studentCard;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_role_select);

        teacherCard = findViewById(R.id.teacherCard);
        studentCard = findViewById(R.id.studentCard);

        // Teacher login page
        teacherCard.setOnClickListener(v ->
                startActivity(new Intent(RoleSelectActivity.this, TeacherLogin.class)));

        // Student login (using same login for now)
        studentCard.setOnClickListener(v ->
                startActivity(new Intent(RoleSelectActivity.this,student_login.class)));
    }
}
