package com.example.mysample;

import android.Manifest;
import android.app.ProgressDialog;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.View;
import android.provider.MediaStore;
import android.util.Log;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.mysample.adapters.RoomsAdapter;
import com.example.mysample.api.ApiCallback;
import com.example.mysample.models.RoomModel;
import com.example.mysample.network.ApiRepository;
import com.example.mysample.utils.PdfDownloadHelper;

import okhttp3.ResponseBody;

import java.util.ArrayList;

public class ViewSeatsActivity extends AppCompatActivity {

    private static final int PERMISSION_REQUEST_CODE = 101;
    private ApiRepository apiRepository;
    private PdfDownloadHelper pdfDownloadHelper;
    private int currentUploadId = -1;
    private ProgressDialog progressDialog;
    private static final String TAG = "ViewSeatsActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_view_seats);

        // Initialize API repository and PDF helper
        apiRepository = new ApiRepository(this);
        pdfDownloadHelper = new PdfDownloadHelper(this);

        RecyclerView recyclerView = findViewById(R.id.recyclerRooms);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        // Get rooms from intent
        ArrayList<RoomModel> rooms = getIntent().getParcelableArrayListExtra("rooms");

        if (rooms != null && !rooms.isEmpty()) {
            RoomsAdapter adapter = new RoomsAdapter(this, rooms);
            recyclerView.setAdapter(adapter);
        }

        // Get upload_id from intent (required for PDF generation)
        currentUploadId = getIntent().getIntExtra("upload_id", -1);

        // Populate exam date and session from Intent extras (dynamic)
        TextView examDateText = findViewById(R.id.examDateText);
        Spinner sessionSpinner = findViewById(R.id.sessionSpinner);

        String[] sessions = {"FN", "AN"};
        ArrayAdapter<String> spinnerAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, sessions);
        sessionSpinner.setAdapter(spinnerAdapter);

        Intent intent = getIntent();
        if (intent != null) {
            String examDate = intent.getStringExtra("exam_date");
            String session = intent.getStringExtra("session");

            if (examDate != null && !examDate.isEmpty()) {
                examDateText.setText(examDate);
            }

            if (session != null && !session.isEmpty()) {
                if (session.equalsIgnoreCase("FN")) {
                    sessionSpinner.setSelection(0);
                } else if (session.equalsIgnoreCase("AN")) {
                    sessionSpinner.setSelection(1);
                }
            }
        }

        ImageView backButton = findViewById(R.id.backButton);
        backButton.setOnClickListener(v -> {
            // Navigate back to GenerateSeatsActivity
            Intent backIntent = new Intent(ViewSeatsActivity.this, GenerateSeatsActivity.class);
            backIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(backIntent);
            finish(); // Finish current activity
        });

        // SAVE button listener - Generate and download PDF
        Button saveButton = findViewById(R.id.saveButton);
        saveButton.setOnClickListener(v -> onSaveButtonClicked());

        Button homeButton = findViewById(R.id.homeButton);
        homeButton.setOnClickListener(v -> {
            Intent homeIntent = new Intent(ViewSeatsActivity.this, Faculty_page.class);
            startActivity(homeIntent);
        });

        Button logoutButton = findViewById(R.id.logoutButton);
        logoutButton.setOnClickListener(v -> showLogoutDialog());
    }

    private void showLogoutDialog() {
        android.app.AlertDialog.Builder builder = new android.app.AlertDialog.Builder(this);
        View dialogView = getLayoutInflater().inflate(R.layout.activity_dialog_logout, null);
        builder.setView(dialogView);
        
        android.app.AlertDialog dialog = builder.create();
        
        Button btnYesLogout = dialogView.findViewById(R.id.btnYesLogout);
        Button btnCancel = dialogView.findViewById(R.id.btnCancel);
        ImageView closeBtn = dialogView.findViewById(R.id.closeBtn);
        
        btnYesLogout.setOnClickListener(v -> {
            Intent roleIntent = new Intent(ViewSeatsActivity.this, RoleSelectActivity.class);
            roleIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(roleIntent);
            finish();
            dialog.dismiss();
        });
        
        btnCancel.setOnClickListener(v -> dialog.dismiss());
        closeBtn.setOnClickListener(v -> dialog.dismiss());
        
        dialog.show();
    }

    /**
     * Capture all RecyclerView rooms and create one PDF page per room.
     * Uses MediaStore for API 29+ and File fallback for older devices.
     */
    private boolean captureViewToPdf(View view, String fileName) {
        try {
            RecyclerView recyclerView = findViewById(R.id.recyclerRooms);
            if (recyclerView == null || recyclerView.getAdapter() == null) {
                Log.e(TAG, "RecyclerView or adapter is null");
                return false;
            }

            // Measure RecyclerView to full height of all items
            int pageWidth = 1080;
            int pageHeight = 1920;
            int itemCount = recyclerView.getAdapter().getItemCount();

            // Create list to hold each room's rendered bitmap
            java.util.List<Bitmap> roomBitmaps = new java.util.ArrayList<>();

            // Measure and render each room separately
            for (int i = 0; i < itemCount; i++) {
                RecyclerView.ViewHolder vh = recyclerView.getAdapter().onCreateViewHolder(recyclerView, recyclerView.getAdapter().getItemViewType(i));
                if (vh != null) {
                    recyclerView.getAdapter().onBindViewHolder(vh, i);
                    View itemView = vh.itemView;
                    
                    // Measure the item
                    itemView.measure(
                            View.MeasureSpec.makeMeasureSpec(pageWidth, View.MeasureSpec.EXACTLY),
                            View.MeasureSpec.makeMeasureSpec(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED)
                    );
                    int itemHeight = itemView.getMeasuredHeight();
                    itemView.layout(0, 0, pageWidth, itemHeight);

                    // Draw item to bitmap
                    Bitmap itemBitmap = Bitmap.createBitmap(pageWidth, itemHeight, Bitmap.Config.ARGB_8888);
                    Canvas canvas = new Canvas(itemBitmap);
                    canvas.drawColor(android.graphics.Color.WHITE);
                    itemView.draw(canvas);
                    
                    roomBitmaps.add(itemBitmap);
                }
            }

            if (roomBitmaps.isEmpty()) {
                Log.e(TAG, "No room bitmaps created");
                return false;
            }

            // Create PDF with one page per room
            PdfDocument document = new PdfDocument();
            for (int pageNum = 0; pageNum < roomBitmaps.size(); pageNum++) {
                Bitmap roomBitmap = roomBitmaps.get(pageNum);
                int height = roomBitmap.getHeight();
                
                PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(pageWidth, height, pageNum + 1).create();
                PdfDocument.Page page = document.startPage(pageInfo);
                page.getCanvas().drawBitmap(roomBitmap, 0, 0, null);
                document.finishPage(page);
                roomBitmap.recycle();
            }

            // Save to Downloads
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
                values.put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/FindSeat");
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) {
                    document.close();
                    return false;
                }
                java.io.OutputStream out = getContentResolver().openOutputStream(uri);
                if (out == null) {
                    document.close();
                    return false;
                }
                document.writeTo(out);
                out.close();
            } else {
                java.io.File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!downloadsDir.exists()) downloadsDir.mkdirs();
                java.io.File file = new java.io.File(downloadsDir, fileName);
                java.io.FileOutputStream out = new java.io.FileOutputStream(file);
                document.writeTo(out);
                out.close();
            }

            document.close();
            return true;
        } catch (Exception e) {
            Log.e(TAG, "captureViewToPdf error", e);
            return false;
        }
    }

    /**
     * Handle SAVE button click - Initiate PDF download
     */
    private void onSaveButtonClicked() {
        // Capture current screen as PDF and save locally (no PHP)
        if (!pdfDownloadHelper.hasWritePermission()) {
            requestWritePermission();
            return;
        }

        // Capture the activity content view
        try {
            View content = getWindow().getDecorView().findViewById(android.R.id.content);
            String fileName = "Seating_" + System.currentTimeMillis() + ".pdf";
            boolean ok = captureViewToPdf(content, fileName);
            if (ok) {
                Toast.makeText(this, "PDF saved to Downloads: " + fileName, Toast.LENGTH_LONG).show();
            } else {
                Toast.makeText(this, "Failed to save PDF", Toast.LENGTH_SHORT).show();
            }
        } catch (Exception e) {
            Log.e(TAG, "Error capturing PDF", e);
            Toast.makeText(this, "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    /**
     * Request write permission for file download
     */
    private void requestWritePermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            // API 30+ - No specific permission needed for Downloads folder
            downloadPDF();
        } else {
            // API 29 and below - Request WRITE_EXTERNAL_STORAGE
            String[] permissions = pdfDownloadHelper.getRequiredPermissions();
            if (permissions.length > 0) {
                ActivityCompat.requestPermissions(
                        this,
                        permissions,
                        PERMISSION_REQUEST_CODE
                );
            }
        }
    }

    /**
     * Handle permission result
     */
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);

        if (requestCode == PERMISSION_REQUEST_CODE) {
            boolean allGranted = true;
            for (int grantResult : grantResults) {
                if (grantResult != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false;
                    break;
                }
            }

            if (allGranted) {
                downloadPDF();
            } else {
                Toast.makeText(this, "Permission denied. Cannot save PDF.", Toast.LENGTH_SHORT).show();
            }
        }
    }

    /**
     * Download PDF from API and save to Downloads folder
     */
    private void downloadPDF() {
        // Show progress dialog
        progressDialog = new ProgressDialog(this);
        progressDialog.setMessage("Generating PDF...");
        progressDialog.setProgressStyle(ProgressDialog.STYLE_SPINNER);
        progressDialog.setCancelable(false);
        progressDialog.show();

        // Call API to download PDF
        apiRepository.downloadSeatingPDF(currentUploadId, new ApiCallback<ResponseBody>() {
            @Override
            public void onSuccess(ResponseBody response) {
                progressDialog.dismiss();

                try {
                    // Generate filename with timestamp
                    String fileName = "Exam_Seating_" + System.currentTimeMillis() + ".pdf";

                    // Save PDF to Downloads folder
                    if (pdfDownloadHelper.savePdfToDownloads(response.byteStream(), fileName)) {
                        Toast.makeText(
                                ViewSeatsActivity.this,
                                "PDF saved successfully!",
                                Toast.LENGTH_LONG
                        ).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(
                            ViewSeatsActivity.this,
                            "Error saving PDF: " + e.getMessage(),
                            Toast.LENGTH_SHORT
                    ).show();
                }
            }

            @Override
            public void onError(String error) {
                progressDialog.dismiss();
                Toast.makeText(
                        ViewSeatsActivity.this,
                        "Failed to download PDF: " + error,
                        Toast.LENGTH_SHORT
                ).show();
            }
        });
    }
}
