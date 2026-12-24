package com.example.mysample;

import android.app.Dialog;
import android.app.ProgressDialog;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.AsyncTask;
import android.os.Bundle;
import android.util.Log;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.mysample.adapters.StudentResultAdapter;
import com.example.mysample.models.StudentSeat;
import com.example.mysample.network.ApiClient;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

public class StudentResultShowActivity extends AppCompatActivity {

    LinearLayout navHome, navProfile, navLogout;
    RecyclerView resultRecycler;
    StudentResultAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_student_resultshow);

        navHome = findViewById(R.id.navHome);
        navProfile = findViewById(R.id.navProfile);
        navLogout = findViewById(R.id.navLogout);

        resultRecycler = findViewById(R.id.resultRecycler);
        resultRecycler.setLayoutManager(new LinearLayoutManager(this));
        adapter = new StudentResultAdapter(new ArrayList<>());
        resultRecycler.setAdapter(adapter);

        navHome.setOnClickListener(v -> {
            startActivity(new Intent(StudentResultShowActivity.this, StudentSearchActivity.class));
            finish();
        });

        navProfile.setOnClickListener(v -> {
            startActivity(new Intent(StudentResultShowActivity.this, student_profile.class));
            finish();
        });

        navLogout.setOnClickListener(v -> showLogoutDialog());

        // If started with a roll number, fetch seat details
        String roll = null;
        if (getIntent() != null && getIntent().hasExtra("roll")) {
            roll = getIntent().getStringExtra("roll");
        }

        if (roll != null && !roll.trim().isEmpty()) {
            new FetchSeatTask().execute(roll.trim());
        }
    }

    private void showLogoutDialog() {
        Dialog dialog = new Dialog(StudentResultShowActivity.this);
        dialog.setContentView(R.layout.activity_dialog_logout);
        dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));

        Button btnYes = dialog.findViewById(R.id.btnYesLogout);
        Button btnCancel = dialog.findViewById(R.id.btnCancel);
        ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnYes.setOnClickListener(v -> {
            Intent i = new Intent(StudentResultShowActivity.this, student_login.class);
            startActivity(i);
            finish();
            dialog.dismiss();
        });

        btnCancel.setOnClickListener(v -> dialog.dismiss());
        closeBtn.setOnClickListener(v -> dialog.dismiss());

        dialog.show();
    }

    private class FetchSeatTask extends AsyncTask<String, Void, StudentSeat> {
        private ProgressDialog pd;

        @Override
        protected void onPreExecute() {
            super.onPreExecute();
            pd = ProgressDialog.show(StudentResultShowActivity.this, "Please wait", "Fetching seat details...", true, false);
        }

        @Override
        protected StudentSeat doInBackground(String... params) {
            String roll = params[0];
            String urlStr = ApiClient.BASE_URL + "student_search_seat.php?roll_no=" + roll;
            try {
                URL url = new URL(urlStr);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(10000);
                int code = conn.getResponseCode();
                Log.d("FetchSeat", "Response code: " + code);
                BufferedReader br;
                if (code >= 200 && code < 300) br = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                else br = new BufferedReader(new InputStreamReader(conn.getErrorStream()));

                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
                br.close();
                conn.disconnect();

                String response = sb.toString();
                Log.d("FetchSeat", "Response: " + response);

                JSONObject obj = new JSONObject(response);
                boolean success = obj.optBoolean("success", false);
                Log.d("FetchSeat", "Success: " + success);
                if (!success) {
                    Log.d("FetchSeat", "Error message: " + obj.optString("message", "Unknown error"));
                    return null;
                }
                JSONObject seat = obj.optJSONObject("seat");
                Log.d("FetchSeat", "Seat object: " + (seat != null ? seat.toString() : "null"));
                if (seat == null) return null;
                String r = seat.optString("roll_no", "");
                String dept = seat.optString("department", "");
                String room = seat.optString("room_no", "");
                String seatNo = seat.optString("seat_no", "");
                String subjectCode = seat.optString("subject_code", "");
                Log.d("FetchSeat", "Parsed: roll=" + r + ", dept=" + dept + ", room=" + room + ", seat=" + seatNo + ", subject=" + subjectCode);
                return new StudentSeat(r, dept, room, seatNo, subjectCode);
            } catch (Exception e) {
                Log.e("FetchSeat", "Exception: ", e);
                e.printStackTrace();
                return null;
            }
        }

        @Override
        protected void onPostExecute(StudentSeat seat) {
            super.onPostExecute(seat);
            if (pd != null && pd.isShowing()) pd.dismiss();
            if (seat == null) {
                Toast.makeText(StudentResultShowActivity.this, "Seat not found or error", Toast.LENGTH_SHORT).show();
                adapter.setItems(new ArrayList<>());
                return;
            }
            List<StudentSeat> list = new ArrayList<>();
            list.add(seat);
            adapter.setItems(list);
        }
    }
}
