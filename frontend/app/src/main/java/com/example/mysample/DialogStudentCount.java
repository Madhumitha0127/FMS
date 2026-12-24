package com.example.mysample;

import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.Window;

import androidx.annotation.NonNull;

public class DialogStudentCount extends Dialog implements View.OnClickListener {

    public DialogStudentCount(@NonNull Context context) {
        super(context);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        setContentView(R.layout.dialog_student_count);
        findViewById(R.id.ivClose).setOnClickListener(this);
        findViewById(R.id.btnBack).setOnClickListener(this);
        findViewById(R.id.btnContinue).setOnClickListener(this);
    }

    @Override
    public void onClick(View v) {
        if (v.getId() == R.id.btnContinue) {
            getContext().startActivity(new Intent(getContext(), SelectAbsentStudentActivity.class).putExtra("absent_count", 2));
        }
        dismiss();
    }
}
