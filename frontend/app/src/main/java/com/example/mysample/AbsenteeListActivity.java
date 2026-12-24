package com.example.mysample;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import com.example.mysample.network.ApiClient;
import com.example.mysample.utils.SessionManager;
import com.squareup.picasso.Picasso;

import java.lang.reflect.Type;
import java.util.ArrayList;

public class AbsenteeListActivity extends AppCompatActivity {

    private RecyclerView absenteeRecyclerView;
    private AbsenteeRecordAdapter adapter;
    private ArrayList<AbsenteeRecord> absenteeRecords;
    private ImageView profileIcon;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.absentee_list_activity);

        // ===== LOAD FACULTY HEADER =====
        SessionManager sessionManager = new SessionManager(this);
        android.widget.TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        android.widget.TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
        adminEmail.setText(sessionManager.getFacultyEmail());

        profileIcon = findViewById(R.id.profileIcon);
        loadProfileIcon();
        profileIcon.setOnClickListener(v ->
                startActivity(new Intent(AbsenteeListActivity.this, FacultyProfileActivity.class))
        );

        absenteeRecyclerView = findViewById(R.id.absenteeRecyclerView);
        absenteeRecyclerView.setLayoutManager(new LinearLayoutManager(this));

        // Load records from SharedPreferences
        loadAbsenteeRecords();

        // Setup adapter
        adapter = new AbsenteeRecordAdapter(this, absenteeRecords);
        absenteeRecyclerView.setAdapter(adapter);

        // Clear All button
        findViewById(R.id.btnClearAll).setOnClickListener(v -> clearAllRecords());

        // Back button
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());

        // Bottom navigation
        findViewById(R.id.navHome).setOnClickListener(v -> {
            Intent intent = new Intent(AbsenteeListActivity.this, Faculty_page.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            startActivity(intent);
        });

        findViewById(R.id.navProfile).setOnClickListener(v -> {
            startActivity(new Intent(AbsenteeListActivity.this, FacultyProfileActivity.class));
        });

        findViewById(R.id.navLogout).setOnClickListener(v -> {
            // Clear faculty session using SessionManager
            SessionManager sessionMgr = new SessionManager(AbsenteeListActivity.this);
            sessionMgr.logout();
            
            Intent intent = new Intent(AbsenteeListActivity.this, RoleSelectActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });
    }

    private void loadAbsenteeRecords() {
        SharedPreferences prefs = getSharedPreferences("AbsenteePrefs", MODE_PRIVATE);
        Gson gson = new Gson();
        String json = prefs.getString("absentee_records", null);
        Type type = new TypeToken<ArrayList<AbsenteeRecord>>() {}.getType();
        absenteeRecords = gson.fromJson(json, type);
        if (absenteeRecords == null) {
            absenteeRecords = new ArrayList<>();
        }
    }

    private void clearAllRecords() {
        SharedPreferences prefs = getSharedPreferences("AbsenteePrefs", MODE_PRIVATE);
        prefs.edit().remove("absentee_records").apply();
        absenteeRecords.clear();
        adapter.notifyDataSetChanged();
        Toast.makeText(this, "All records cleared", Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onResume() {
        super.onResume();
        SessionManager sessionManager = new SessionManager(this);
        android.widget.TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        android.widget.TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
        adminEmail.setText(sessionManager.getFacultyEmail());
        loadProfileIcon();
    }

    private void loadProfileIcon() {
        SessionManager sessionManager = new SessionManager(this);
        String profileImagePath = sessionManager.getProfileImage();
        if (profileImagePath != null && !profileImagePath.isEmpty()) {
            String imageUrl = profileImagePath.startsWith("http")
                    ? profileImagePath
                    : ApiClient.BASE_URL + "../" + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            String cacheBusted = imageUrl + "?v=" + System.currentTimeMillis();
            Picasso.get()
                    .load(cacheBusted)
                    .placeholder(R.drawable.baseline_account_circle_24)
                    .error(R.drawable.baseline_account_circle_24)
                    .fit()
                    .centerCrop()
                    .into(profileIcon);
        } else {
            profileIcon.setImageResource(R.drawable.baseline_account_circle_24);
        }
    }
}
