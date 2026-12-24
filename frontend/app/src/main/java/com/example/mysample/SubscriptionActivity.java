package com.example.mysample;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class SubscriptionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_subscription);

        TextView btnSkipForNow = findViewById(R.id.btnSkipForNow);
        btnSkipForNow.setOnClickListener(v -> {
            startActivity(new Intent(SubscriptionActivity.this, RoleSelectActivity.class));
        });
    }
}
