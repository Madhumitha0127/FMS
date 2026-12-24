package com.example.mysample;

import android.app.ProgressDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.view.DragEvent;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AlertDialog;
import android.view.LayoutInflater;

import com.squareup.picasso.Picasso;


import com.example.mysample.api.ApiCallback;
import com.example.mysample.models.RoomModel;
import com.example.mysample.models.SeatModel;
import com.example.mysample.models.TableModel;
import com.example.mysample.models.SeatingResponse;
import com.example.mysample.models.UploadResponse;
import com.example.mysample.network.ApiRepository;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

public class GenerateSeatsActivity extends AppCompatActivity {

    private LinearLayout uploadBox;
    private TextView tvUploadHint;
    private TextView tvSelectedFileName;
    private TextView tvChangeFile;
    private TextView facultyName, facultySubtitle;
    private EditText roomNo;
    private Button btnGenerate;
    private ImageView profileIcon;
    private LinearLayout navHome, navProfile, navLogout;

    private Uri selectedCsvUri;
    private ActivityResultLauncher<String> csvPickerLauncher;
    private String passedExamDate = "";
    private String passedSession = "";
    private ApiRepository apiRepository;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_generate_seats);

        // views
        uploadBox = findViewById(R.id.uploadBox);
        tvUploadHint = findViewById(R.id.tvUploadHint);
        tvSelectedFileName = findViewById(R.id.tvSelectedFileName);
        tvChangeFile = findViewById(R.id.tvChangeFile);
        facultyName = findViewById(R.id.facultyName);
        facultySubtitle = findViewById(R.id.facultySubtitle);

        roomNo = findViewById(R.id.roomNo);
        btnGenerate = findViewById(R.id.btnGenerate);

        profileIcon = findViewById(R.id.profileIcon);
        navHome = findViewById(R.id.navHome);
        navProfile = findViewById(R.id.navProfile);
        navLogout = findViewById(R.id.navLogout);

        apiRepository = new ApiRepository();

        // Load faculty data from SharedPreferences
        SharedPreferences prefs = getSharedPreferences("FacultyPrefs", MODE_PRIVATE);
        String facultyNameStr = prefs.getString("full_name", "Faculty");
        facultyName.setText("Welcome back, " + facultyNameStr);
        facultySubtitle.setText("Ensuring fair and organized exam seating");
        
        // Configure profile icon view and load image from prefs
        profileIcon.setScaleType(ImageView.ScaleType.CENTER_CROP);
        profileIcon.setAdjustViewBounds(true);
        loadProfileIconFromPrefs();

        // Register file picker
        csvPickerLauncher = registerForActivityResult(
                new ActivityResultContracts.GetContent(),
                this::handlePickedFile
        );

        // Read exam_date and session from intent extras
        if (getIntent() != null) {
            passedExamDate = getIntent().getStringExtra("exam_date");
            passedSession = getIntent().getStringExtra("session");
        }

        // Open picker when user taps change file or hint
        View.OnClickListener openPicker = v -> csvPickerLauncher.launch("text/csv");
        tvChangeFile.setOnClickListener(openPicker);
        tvUploadHint.setOnClickListener(openPicker);

        // clicking filename opens full content dialog
        tvSelectedFileName.setOnClickListener(v -> {
            if (selectedCsvUri != null) showCsvContentDialog(selectedCsvUri);
            else csvPickerLauncher.launch("text/csv");
        });

        // drag & drop support on uploadBox
        uploadBox.setOnDragListener((v, event) -> {
            switch (event.getAction()) {
                case DragEvent.ACTION_DRAG_STARTED:
                    return event.getClipDescription() != null &&
                            (event.getClipDescription().hasMimeType("text/csv") ||
                                    event.getClipDescription().hasMimeType("application/octet-stream"));

                case DragEvent.ACTION_DROP:
                    ClipData clipData = event.getClipData();
                    if (clipData != null && clipData.getItemCount() > 0) {
                        Uri droppedUri = clipData.getItemAt(0).getUri();
                        if (droppedUri != null) {
                            handlePickedFile(droppedUri);
                            return true;
                        }
                    }
                    return false;

                default:
                    return true;
            }
        });

        // Generate button - upload CSV and call GA endpoint using Retrofit
        btnGenerate.setOnClickListener(v -> {
            if (selectedCsvUri == null) {
                Toast.makeText(this, "Please select a CSV file first", Toast.LENGTH_SHORT).show();
                return;
            }
            String room = roomNo.getText().toString().trim();
            if (room.isEmpty()) {
                Toast.makeText(this, "Enter room number", Toast.LENGTH_SHORT).show();
                return;
            }
            // Strict validation: allow only numbers separated by single commas (no letters, no spaces, no special chars)
            // Examples valid: "201" or "201,202,203"
            if (!room.matches("^[0-9]+(,[0-9]+)*$")) {
                Toast.makeText(this, "Room number must contain only numbers separated by commas", Toast.LENGTH_SHORT).show();
                return;
            }
            int perTable = 8;

            // Get teacher_id (pass 1 for now, or get from SharedPreferences if available)
            int teacherId = 1;

            // Generate seats using Retrofit
            generateSeatsWithRetrofit(selectedCsvUri, teacherId, room, perTable);
        });

        

        // nav/profile behavior
        profileIcon.setOnClickListener(v -> startActivity(new Intent(this, FacultyProfileActivity.class)));
        navHome.setOnClickListener(v -> {
            startActivity(new Intent(this, Faculty_page.class));
            finish();
        });
        navProfile.setOnClickListener(v -> startActivity(new Intent(this, FacultyProfileActivity.class)));
        navLogout.setOnClickListener(v -> showLogoutDialog());

        resetUploadUI();
    }

    private void handlePickedFile(Uri uri) {
        if (uri == null) {
            Toast.makeText(this, "No file selected", Toast.LENGTH_SHORT).show();
            return;
        }

        String name = getFileName(uri);
        selectedCsvUri = uri;
        tvSelectedFileName.setText(name != null ? name : "file.csv");
        tvSelectedFileName.setVisibility(View.VISIBLE);
        tvUploadHint.setVisibility(View.GONE);
        tvChangeFile.setText(getString(R.string.change_file));
        Toast.makeText(this, "Selected: " + name, Toast.LENGTH_SHORT).show();
    }

    private void resetUploadUI() {
        tvUploadHint.setVisibility(View.VISIBLE);
        tvSelectedFileName.setVisibility(View.GONE);
        tvChangeFile.setText(getString(R.string.browse_files));
        selectedCsvUri = null;
    }

    private String getFileName(Uri uri) {
        String result = null;
        try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx != -1) result = cursor.getString(idx);
            }
        } catch (Exception ignored) {}
        return result;
    }

    private void showCsvContentDialog(Uri uri) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        LayoutInflater inflater = getLayoutInflater();
        View dialogView = inflater.inflate(R.layout.dialog_csv_content, null);
        builder.setView(dialogView);

        TextView tvCsvContent = dialogView.findViewById(R.id.tvCsvContent);
        Button btnClose = dialogView.findViewById(R.id.btnCloseCsvDialog);

        tvCsvContent.setText("Loading...");

        final AlertDialog dialog = builder.create();
        dialog.show();

        btnClose.setOnClickListener(v -> dialog.dismiss());

        // Read file on background thread to avoid UI blocking
        new Thread(() -> {
            StringBuilder sb = new StringBuilder();
            try (InputStream in = getContentResolver().openInputStream(uri);
                 java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(in))) {
                String line;
                int lines = 0;
                // limit to first 1000 lines to avoid huge content
                while ((line = reader.readLine()) != null && lines < 1000) {
                    sb.append(line).append('\n');
                    lines++;
                }
            } catch (Exception e) {
                sb.setLength(0);
                sb.append("Failed to read file: ").append(e.getMessage());
            }

            final String content = sb.toString();
            runOnUiThread(() -> tvCsvContent.setText(content));
        }).start();
    }

    private void showLogoutDialog() {
        final android.app.Dialog dialog = new android.app.Dialog(this);
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.activity_dialog_logout);

        Button btnYesLogout = dialog.findViewById(R.id.btnYesLogout);
        Button btnCancel = dialog.findViewById(R.id.btnCancel);
        ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        closeBtn.setOnClickListener(v -> dialog.dismiss());

        btnYesLogout.setOnClickListener(v -> {
            dialog.dismiss();
            Toast.makeText(getApplicationContext(), "Logout Successful", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(GenerateSeatsActivity.this, RoleSelectActivity.class);
            startActivity(intent);
            finish();
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            dialog.getWindow().setLayout(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT);
            dialog.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
            dialog.getWindow().setGravity(android.view.Gravity.CENTER);
        }
    }

    private void generateSeatsWithRetrofit(Uri csvUri, int teacherId, String room, int perTable) {
        final ProgressDialog pd = ProgressDialog.show(this, "Processing", "Generating seats...", true, false);

        File tempFile;
        try {
            tempFile = new File(getCacheDir(), "upload.csv");
            try (InputStream in = getContentResolver().openInputStream(csvUri);
                 FileOutputStream out = new FileOutputStream(tempFile)) {
                byte[] buf = new byte[1024];
                int len;
                while ((len = in.read(buf)) > 0) out.write(buf, 0, len);
            }
        } catch (Exception e) {
            pd.dismiss();
            Toast.makeText(this, "File processing failed", Toast.LENGTH_SHORT).show();
            return;
        }

        apiRepository.uploadCSV(tempFile, teacherId, room, passedExamDate, passedSession, new ApiCallback<UploadResponse>() {
            @Override
            public void onSuccess(UploadResponse uploadResp) {
                if (uploadResp == null || !uploadResp.status) {
                    pd.dismiss();
                    Toast.makeText(GenerateSeatsActivity.this, "Upload failed: " + (uploadResp != null ? uploadResp.message : "No response"), Toast.LENGTH_SHORT).show();
                    return;
                }

                apiRepository.generateSeating(uploadResp.upload_id, perTable, new ApiCallback<SeatingResponse>() {
                    @Override
                    public void onSuccess(SeatingResponse response) {
                        pd.dismiss();
                        if (response != null && response.isSuccess()) {
                            ArrayList<RoomModel> rooms = (ArrayList<RoomModel>) parseSeatingResponse(response);
                            if (rooms != null && !rooms.isEmpty()) {
                                Intent intent = new Intent(GenerateSeatsActivity.this, ViewSeatsActivity.class);
                                intent.putParcelableArrayListExtra("rooms", rooms);
                                intent.putExtra("exam_date", passedExamDate);
                                intent.putExtra("session", passedSession);
                                // Pass upload_id for PDF generation
                                intent.putExtra("upload_id", uploadResp.upload_id);
                                startActivity(intent);
                            } else {
                                Toast.makeText(GenerateSeatsActivity.this, "No seating data in response", Toast.LENGTH_SHORT).show();
                            }
                        } else {
                            Toast.makeText(GenerateSeatsActivity.this, "Generation failed: " + (response != null ? response.getMessage() : "No response"), Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onError(String error) {
                        pd.dismiss();
                        Toast.makeText(GenerateSeatsActivity.this, "Generation error: " + error, Toast.LENGTH_LONG).show();
                    }
                });
            }

            @Override
            public void onError(String error) {
                pd.dismiss();
                Toast.makeText(GenerateSeatsActivity.this, "Upload error: " + error, Toast.LENGTH_LONG).show();
            }
        });
    }

    private List<RoomModel> parseSeatingResponse(SeatingResponse response) {
        List<RoomModel> rooms = new ArrayList<>();
        if (response == null) return rooms;

        List<SeatingResponse.AssignmentRoom> assignments = response.getAssignments();
        if (assignments == null || assignments.isEmpty()) return rooms;

        for (SeatingResponse.AssignmentRoom aRoom : assignments) {
            int roomId = aRoom.getRoomId();
            String roomName = aRoom.getRoomName();
            List<TableModel> tableModels = new ArrayList<>();

            List<SeatingResponse.AssignmentTable> aTables = aRoom.getTables();
            if (aTables != null) {
                for (SeatingResponse.AssignmentTable aTable : aTables) {
                    int tableNo = aTable.getTableNo();
                    List<String> seatRolls = aTable.getSeats();
                    List<SeatModel> seatModels = new ArrayList<>();
                    if (seatRolls != null) {
                        for (int i = 0; i < seatRolls.size(); i++) {
                            String roll = seatRolls.get(i) != null ? seatRolls.get(i) : "";
                            // department/subject are not provided in assignments — leave empty
                            seatModels.add(new SeatModel(roll, "", "", i));
                        }
                    }
                    tableModels.add(new TableModel(tableNo, seatModels));
                }
            }

            rooms.add(new RoomModel(roomId, roomName != null ? roomName : ("Room " + roomId), tableModels));
        }

        return rooms;
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Reload faculty data when returning to this activity
        SharedPreferences prefs = getSharedPreferences("FacultyPrefs", MODE_PRIVATE);
        String facultyNameStr = prefs.getString("full_name", "Faculty");
        facultyName.setText("Welcome back, " + facultyNameStr);
        facultySubtitle.setText("Ensuring fair and organized exam seating");
        // Reload profile icon in case it changed
        loadProfileIconFromPrefs();
    }

    // Helper to load profile icon from SharedPreferences with cache-busting
    private void loadProfileIconFromPrefs() {
        SharedPreferences prefs = getSharedPreferences("FacultyPrefs", MODE_PRIVATE);
        String profileImagePath = prefs.getString("profile_image", "");
        if (profileImagePath != null && !profileImagePath.isEmpty()) {
            // Extract base URL from ApiClient.BASE_URL
            // ApiClient.BASE_URL = "http://10.217.171.146/findseat1/findseat/api/"
            // We need: "http://10.217.171.146/findseat1/"
            String baseUrl = com.example.mysample.network.ApiClient.BASE_URL
                    .replace("/findseat/api/", "/")
                    .replace("/findseat/api", "/");
            
            String imageUrl = profileImagePath.startsWith("http") ? profileImagePath : baseUrl + profileImagePath;
            try { Picasso.get().invalidate(imageUrl); } catch (Exception ignored) {}
            long version = prefs.getLong("profile_image_version", System.currentTimeMillis());
            String cacheBusted = imageUrl + "?v=" + version;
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
