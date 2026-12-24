package com.example.mysample;

import android.app.DatePickerDialog;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.example.mysample.utils.SessionManager;

import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

public class MLAttendanceActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_1 = 1;
    private static final int PICK_IMAGE_2 = 2;

    private static final int INPUT_SIZE = 640;
    private static final float CONF_THRESHOLD = 0.15f;  // Lowered threshold
    private static final float IOU_THRESHOLD = 0.5f;

    private TextView tvRoomNumber, tvSelectedDate, tvSelectedSession;
    private ImageView ivPreview1, ivPreview2;
    private LinearLayout layoutNoImage1, layoutNoImage2;
    private Button btnUpload1, btnUpload2, btnBackAttendance, btnDetect;

    private boolean isImage1Uploaded = false;
    private boolean isImage2Uploaded = false;

    private Uri imageUri1, imageUri2;
    private Interpreter interpreter;
    private String roomNumber, selectedDate = "", selectedSession = "FN";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.ml_attendance_activity);

        tvRoomNumber = findViewById(R.id.tvRoomNumber);
        tvSelectedDate = findViewById(R.id.tvSelectedDate);
        tvSelectedSession = findViewById(R.id.tvSelectedSession);
        ivPreview1 = findViewById(R.id.ivPreview1);
        ivPreview2 = findViewById(R.id.ivPreview2);
        layoutNoImage1 = findViewById(R.id.layoutNoImage1);
        layoutNoImage2 = findViewById(R.id.layoutNoImage2);
        btnUpload1 = findViewById(R.id.btnUpload1);
        btnUpload2 = findViewById(R.id.btnUpload2);
        btnBackAttendance = findViewById(R.id.btnBackAttendance);
        btnDetect = findViewById(R.id.btnDetect);

        // ===== LOAD FACULTY HEADER DATA =====
        SessionManager sessionManager = new SessionManager(this);
        String facultyName = sessionManager.getFacultyName();      // Get from login session
        String facultyEmail = sessionManager.getFacultyEmail();    // Get from login session
        
        // Update header TextViews with actual faculty data
        TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + facultyName);
        adminEmail.setText(facultyEmail);

        String roomNumberIntent = getIntent().getStringExtra("room_number");
        if (roomNumberIntent != null) {
            roomNumber = roomNumberIntent;
            tvRoomNumber.setText("Room " + roomNumber);
        }

        findViewById(R.id.ivSelectDate).setOnClickListener(v -> openDatePicker());
        tvSelectedDate.setOnClickListener(v -> openDatePicker());

        findViewById(R.id.ivSelectSession).setOnClickListener(v -> toggleSession());
        tvSelectedSession.setOnClickListener(v -> toggleSession());

        // Upload button listeners with validation
        btnUpload1.setOnClickListener(v -> {
            if (validateDateAndSession()) {
                openGallery(PICK_IMAGE_1);
            }
        });
        btnUpload2.setOnClickListener(v -> {
            if (validateDateAndSession()) {
                openGallery(PICK_IMAGE_2);
            }
        });
        btnBackAttendance.setOnClickListener(v -> finish());

        try {
            interpreter = new Interpreter(loadModelFile());
        } catch (IOException e) {
            android.util.Log.e("MLAttendanceActivity", "Failed to load ML model", e);
            Toast.makeText(this, "Failed to load ML model: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }

        btnDetect.setOnClickListener(v -> runML());

        // Setup bottom navigation listeners
        setupBottomNavigation();

        // Setup profile icon click listener
        ImageView profileIcon = findViewById(R.id.profileIcon);
        profileIcon.setOnClickListener(v -> {
            Intent intent = new Intent(MLAttendanceActivity.this, FacultyProfileActivity.class);
            startActivity(intent);
        });
    }

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.navHome);
        LinearLayout navProfile = findViewById(R.id.navProfile);
        LinearLayout navLogout = findViewById(R.id.navLogout);

        navHome.setOnClickListener(v -> {
            Intent intent = new Intent(MLAttendanceActivity.this, Faculty_page.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(intent);
        });

        navProfile.setOnClickListener(v -> {
            Intent intent = new Intent(MLAttendanceActivity.this, FacultyProfileActivity.class);
            startActivity(intent);
        });

        navLogout.setOnClickListener(v -> showLogoutDialog());
    }

    private void showLogoutDialog() {
        final android.app.Dialog dialog = new android.app.Dialog(this);
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.activity_dialog_logout);

        android.widget.Button btnYesLogout = dialog.findViewById(R.id.btnYesLogout);
        android.widget.Button btnCancel = dialog.findViewById(R.id.btnCancel);
        android.widget.ImageView closeBtn = dialog.findViewById(R.id.closeBtn);

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        closeBtn.setOnClickListener(v -> dialog.dismiss());

        btnYesLogout.setOnClickListener(v -> {
            dialog.dismiss();
            // Clear faculty session
            SessionManager sessionManager = new SessionManager(MLAttendanceActivity.this);
            sessionManager.logout();
            
            Toast.makeText(getApplicationContext(), "Logout Successful", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(MLAttendanceActivity.this, RoleSelectActivity.class);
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

    // -------------------- ML EXECUTION --------------------

    private void runML() {
        if (!isImage1Uploaded || !isImage2Uploaded) {
            Toast.makeText(this, "Please upload both images", Toast.LENGTH_SHORT).show();
            return;
        }

        try {
            Bitmap bmp1 = getBitmapFromUri(imageUri1);
            Bitmap bmp2 = getBitmapFromUri(imageUri2);

            if (interpreter == null) {
                Toast.makeText(this, "ML model not loaded", Toast.LENGTH_LONG).show();
                return;
            }

            int count1 = detectPeople(bmp1);
            int count2 = detectPeople(bmp2);
            int total = count1 + count2;

            Intent intent = new Intent(this, DialogStudentCountActivity.class);
            intent.putExtra("front_count", count1);
            intent.putExtra("back_count", count2);
            intent.putExtra("total_count", total);
            intent.putExtra("image_uri_1", imageUri1.toString());
            intent.putExtra("image_uri_2", imageUri2.toString());
            intent.putExtra("room_number", roomNumber);
            intent.putExtra("exam_date", selectedDate);
            intent.putExtra("session", selectedSession);

            // Grant URI permissions
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            grantUriPermission(getPackageName(), imageUri1, Intent.FLAG_GRANT_READ_URI_PERMISSION);
            grantUriPermission(getPackageName(), imageUri2, Intent.FLAG_GRANT_READ_URI_PERMISSION);

            startActivity(intent);

        } catch (Exception e) {
            android.util.Log.e("MLAttendanceActivity", "Detection failed", e);
            Toast.makeText(this, "Detection failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    // -------------------- YOLO DETECTION --------------------

    private int detectPeople(Bitmap bitmap) {
        try {
            // Convert HARDWARE bitmap to ARGB_8888 to allow pixel access
            Bitmap softwareBitmap = convertToSoftwareBitmap(bitmap);
            Bitmap resized = Bitmap.createScaledBitmap(softwareBitmap, INPUT_SIZE, INPUT_SIZE, true);
            
            // Prepare input tensor - normalize to 0-1 range
            ByteBuffer input = ByteBuffer.allocateDirect(1 * INPUT_SIZE * INPUT_SIZE * 3 * 4);
            input.order(ByteOrder.nativeOrder());

            int[] pixels = new int[INPUT_SIZE * INPUT_SIZE];
            resized.getPixels(pixels, 0, INPUT_SIZE, 0, 0, INPUT_SIZE, INPUT_SIZE);

            // Convert to RGB and normalize
            for (int pixel : pixels) {
                float r = ((pixel >> 16) & 0xFF) / 255f;
                float g = ((pixel >> 8) & 0xFF) / 255f;
                float b = ((pixel) & 0xFF) / 255f;
                
                input.putFloat(r);
                input.putFloat(g);
                input.putFloat(b);
            }

            input.rewind();

            // Output tensor: [1, 84, 8400]
            float[][][] output = new float[1][84][8400];
            interpreter.run(input, output);

            List<float[]> boxes = new ArrayList<>();
            List<Float> scores = new ArrayList<>();

            int imgWidth = bitmap.getWidth();
            int imgHeight = bitmap.getHeight();

            // Parse detections from output tensor
            for (int i = 0; i < 8400; i++) {
                // Get coordinates
                float cx = output[0][0][i];
                float cy = output[0][1][i];
                float bw = output[0][2][i];
                float bh = output[0][3][i];

                // Get class scores (indices 4-83 are 80 classes)
                float bestScore = 0;
                int bestClassId = -1;

                for (int c = 0; c < 80; c++) {
                    float score = output[0][4 + c][i];
                    if (score > bestScore) {
                        bestScore = score;
                        bestClassId = c;
                    }
                }

                // Check if it's a person (class 0) with sufficient confidence
                if (bestClassId == 0 && bestScore > CONF_THRESHOLD) {
                    // Denormalize coordinates to image size
                    float x1 = (cx - bw / 2) * imgWidth;
                    float y1 = (cy - bh / 2) * imgHeight;
                    float boxWidth = bw * imgWidth;
                    float boxHeight = bh * imgHeight;
                    
                    // Validate box dimensions
                    if (boxWidth > 0 && boxHeight > 0) {
                        boxes.add(new float[]{x1, y1, boxWidth, boxHeight});
                        scores.add(bestScore);
                    }
                }
            }

            android.util.Log.d("MLAttendanceActivity", "Detections before NMS: " + boxes.size());
            
            // Apply NMS
            int finalCount = applyNMS(boxes, scores);
            
            android.util.Log.d("MLAttendanceActivity", "Detections after NMS: " + finalCount);
            android.util.Log.d("MLAttendanceActivity", "Confidence threshold: " + CONF_THRESHOLD);
            
            return finalCount;
        } catch (Exception e) {
            android.util.Log.e("MLAttendanceActivity", "Detection error", e);
            e.printStackTrace();
            return 0;
        }
    }

    private int applyNMS(List<float[]> boxes, List<Float> scores) {
        if (boxes.isEmpty()) {
            return 0;
        }

        // Create indices sorted by score (descending)
        Integer[] indices = new Integer[scores.size()];
        for (int i = 0; i < scores.size(); i++) {
            indices[i] = i;
        }
        
        // Sort by score descending
        java.util.Arrays.sort(indices, (a, b) -> Float.compare(scores.get(b), scores.get(a)));

        List<Integer> keep = new ArrayList<>();

        while (indices.length > 0) {
            int i = indices[0];
            keep.add(i);

            if (indices.length == 1) break;

            // Calculate IoU with all remaining boxes
            List<Integer> remaining = new ArrayList<>();
            for (int j = 1; j < indices.length; j++) {
                float iouScore = iou(boxes.get(i), boxes.get(indices[j]));
                if (iouScore <= IOU_THRESHOLD) {
                    remaining.add(indices[j]);
                }
            }

            indices = remaining.toArray(new Integer[0]);
        }

        android.util.Log.d("MLAttendanceActivity", "NMS: removed " + (boxes.size() - keep.size()) + " overlapping boxes");
        return keep.size();
    }

    private float iou(float[] a, float[] b) {
        float x1 = Math.max(a[0], b[0]);
        float y1 = Math.max(a[1], b[1]);
        float x2 = Math.min(a[0] + a[2], b[0] + b[2]);
        float y2 = Math.min(a[1] + a[3], b[1] + b[3]);

        float inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
        float union = a[2] * a[3] + b[2] * b[3] - inter;
        return inter / union;
    }

    // -------------------- HELPERS --------------------

    private Bitmap convertToSoftwareBitmap(Bitmap hwBitmap) {
        if (hwBitmap.getConfig() == Bitmap.Config.HARDWARE) {
            Bitmap swBitmap = hwBitmap.copy(Bitmap.Config.ARGB_8888, false);
            return swBitmap;
        }
        return hwBitmap;
    }

    private MappedByteBuffer loadModelFile() throws IOException {
        try {
            FileInputStream fis = new FileInputStream(
                    getAssets().openFd("yolov8s_float16.tflite").getFileDescriptor()
            );
            FileChannel channel = fis.getChannel();
            long startOffset = getAssets().openFd("yolov8s_float16.tflite").getStartOffset();
            long declaredLength = getAssets().openFd("yolov8s_float16.tflite").getDeclaredLength();
            MappedByteBuffer buffer = channel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength);
            fis.close();
            return buffer;
        } catch (IOException e) {
            android.util.Log.e("MLAttendanceActivity", "Error loading model file", e);
            throw e;
        }
    }

    private Bitmap getBitmapFromUri(Uri uri) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            return ImageDecoder.decodeBitmap(
                    ImageDecoder.createSource(getContentResolver(), uri)
            );
        } else {
            return MediaStore.Images.Media.getBitmap(getContentResolver(), uri);
        }
    }

    private void openGallery(int requestCode) {
        Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
        startActivityForResult(intent, requestCode);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri uri = data.getData();
            if (requestCode == PICK_IMAGE_1) {
                imageUri1 = uri;
                ivPreview1.setImageURI(uri);
                layoutNoImage1.setVisibility(View.GONE);
                ivPreview1.setVisibility(View.VISIBLE);
                isImage1Uploaded = true;
            } else if (requestCode == PICK_IMAGE_2) {
                imageUri2 = uri;
                ivPreview2.setImageURI(uri);
                layoutNoImage2.setVisibility(View.GONE);
                ivPreview2.setVisibility(View.VISIBLE);
                isImage2Uploaded = true;
            }
        }
    }

    private void openDatePicker() {
        Calendar c = Calendar.getInstance();
        DatePickerDialog dp = new DatePickerDialog(this,
                (view, y, m, d) -> {
                    selectedDate = d + "/" + (m + 1) + "/" + y;
                    tvSelectedDate.setText(selectedDate);
                },
                c.get(Calendar.YEAR),
                c.get(Calendar.MONTH),
                c.get(Calendar.DAY_OF_MONTH));
        dp.show();
    }

    private void toggleSession() {
        selectedSession = selectedSession.equals("FN") ? "AN" : "FN";
        tvSelectedSession.setText(selectedSession);
    }

    /**
     * Validate if both Date and Session are selected
     * @return true if both are selected, false otherwise
     */
    private boolean validateDateAndSession() {
        // Check if Date is selected (not empty and not default "Date" text)
        String currentDate = tvSelectedDate.getText().toString().trim();
        boolean isDateSelected = !currentDate.isEmpty() && !currentDate.equals("Date");
        
        // Check if Session is selected (not empty and not default "Session" text)
        String currentSession = tvSelectedSession.getText().toString().trim();
        boolean isSessionSelected = !currentSession.isEmpty() && !currentSession.equals("Session");
        
        // If both not selected, show validation error
        if (!isDateSelected || !isSessionSelected) {
            Toast.makeText(this, "Please select Date and Session first", Toast.LENGTH_SHORT).show();
            return false;
        }
        
        return true;
    }
}
