package com.example.mysample.utils;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Environment;
import android.util.Log;
import android.widget.Toast;

import androidx.core.content.ContextCompat;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;

/**
 * PDF Download Helper
 * 
 * Handles downloading PDF files from API responses and saving them
 * to the device's Downloads folder with proper permission handling.
 */
public class PdfDownloadHelper {

    private static final String TAG = "PdfDownloadHelper";
    private final Context context;

    /**
     * Constructor
     * 
     * @param context Android context
     */
    public PdfDownloadHelper(Context context) {
        this.context = context;
    }

    /**
     * Check if write permission is granted
     * For API 30+, we use scoped storage (Downloads is managed)
     * For API 29 and below, we check WRITE_EXTERNAL_STORAGE
     * 
     * @return true if permission is granted or not needed
     */
    public boolean hasWritePermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            // API 30+ uses scoped storage, no WRITE_EXTERNAL_STORAGE needed for Downloads
            return true;
        } else {
            return ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.WRITE_EXTERNAL_STORAGE
            ) == PackageManager.PERMISSION_GRANTED;
        }
    }

    /**
     * Get the requested permissions array for requesting
     * 
     * @return Array of permissions to request
     */
    public String[] getRequiredPermissions() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            return new String[0]; // No specific permission needed for API 30+
        } else {
            return new String[]{
                    Manifest.permission.WRITE_EXTERNAL_STORAGE,
                    Manifest.permission.READ_EXTERNAL_STORAGE
            };
        }
    }

    /**
     * Save PDF file to Downloads folder with enhanced error handling
     * 
     * @param inputStream Input stream from API response
     * @param fileName Name of the file to save
     * @return true if save was successful, false otherwise
     */
    public boolean savePdfToDownloads(InputStream inputStream, String fileName) {
        FileOutputStream outputStream = null;
        try {
            // Validate inputs
            if (inputStream == null) {
                Log.e(TAG, "Input stream is null");
                Toast.makeText(context, "Error: No PDF data received", Toast.LENGTH_SHORT).show();
                return false;
            }

            if (fileName == null || fileName.isEmpty()) {
                fileName = "Exam_Seating_" + System.currentTimeMillis() + ".pdf";
            }

            // Get Downloads directory
            File downloadsDir = getDownloadsDirectory();
            
            if (downloadsDir == null) {
                Log.e(TAG, "Downloads directory is null");
                Toast.makeText(context, "Error: Cannot access Downloads folder", Toast.LENGTH_SHORT).show();
                return false;
            }

            if (!downloadsDir.exists()) {
                Log.i(TAG, "Creating Downloads directory: " + downloadsDir.getAbsolutePath());
                if (!downloadsDir.mkdirs()) {
                    Log.e(TAG, "Failed to create Downloads directory");
                    Toast.makeText(context, "Error: Cannot create Downloads folder", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }

            // Verify directory is writable
            if (!downloadsDir.canWrite()) {
                Log.e(TAG, "Downloads directory is not writable");
                Toast.makeText(context, "Error: Downloads folder is not writable", Toast.LENGTH_SHORT).show();
                return false;
            }

            // Create file in Downloads
            File pdfFile = new File(downloadsDir, fileName);

            // Prevent overwriting by adding a number suffix if file exists
            if (pdfFile.exists()) {
                Log.i(TAG, "File exists, creating with suffix: " + fileName);
                String nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
                String extension = fileName.substring(fileName.lastIndexOf('.'));
                int count = 1;
                while (pdfFile.exists()) {
                    String newFileName = nameWithoutExt + "_" + count + extension;
                    pdfFile = new File(downloadsDir, newFileName);
                    count++;
                }
            }

            Log.i(TAG, "Saving PDF to: " + pdfFile.getAbsolutePath());

            // Write input stream to file with better error handling
            outputStream = new FileOutputStream(pdfFile);
            byte[] buffer = new byte[8192]; // Larger buffer for better performance
            int bytesRead;
            long totalBytesWritten = 0;

            while ((bytesRead = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, bytesRead);
                totalBytesWritten += bytesRead;
            }

            // Flush and close streams properly
            outputStream.flush();
            outputStream.close();
            outputStream = null;
            inputStream.close();

            Log.i(TAG, "PDF saved successfully: " + pdfFile.getName() + " (" + totalBytesWritten + " bytes)");

            // Verify file was created
            if (!pdfFile.exists()) {
                Log.e(TAG, "File was not created despite successful write");
                Toast.makeText(context, "Error: File was not created", Toast.LENGTH_SHORT).show();
                return false;
            }

            if (pdfFile.length() == 0) {
                Log.e(TAG, "File was created but is empty");
                Toast.makeText(context, "Error: PDF is empty", Toast.LENGTH_SHORT).show();
                pdfFile.delete();
                return false;
            }

            String successMessage = "PDF saved: " + pdfFile.getName();
            Log.i(TAG, successMessage);
            Toast.makeText(context, successMessage, Toast.LENGTH_LONG).show();
            return true;

        } catch (IOException e) {
            Log.e(TAG, "IOException while saving PDF: " + e.getMessage(), e);
            Toast.makeText(context, "Failed to save PDF: " + e.getMessage(), Toast.LENGTH_SHORT).show();
            return false;
        } catch (Exception e) {
            Log.e(TAG, "Unexpected error while saving PDF: " + e.getMessage(), e);
            Toast.makeText(context, "Error saving PDF: " + e.getMessage(), Toast.LENGTH_SHORT).show();
            return false;
        } finally {
            // Ensure streams are closed
            try {
                if (outputStream != null) {
                    outputStream.close();
                }
                if (inputStream != null) {
                    inputStream.close();
                }
            } catch (IOException e) {
                Log.e(TAG, "Error closing streams: " + e.getMessage());
            }
        }
    }

    /**
     * Get the Downloads directory
     * Handles both scoped storage (API 30+) and traditional external storage
     * 
     * @return File object pointing to Downloads directory, or null if not accessible
     */
    private File getDownloadsDirectory() {
        try {
            // For API 29+, use Environment.getExternalStoragePublicDirectory
            File downloadsDir = Environment.getExternalStoragePublicDirectory(
                    Environment.DIRECTORY_DOWNLOADS
            );
            
            Log.i(TAG, "Downloads directory path: " + downloadsDir.getAbsolutePath());
            
            // Verify external storage is mounted
            String state = Environment.getExternalStorageState();
            if (!Environment.MEDIA_MOUNTED.equals(state)) {
                Log.e(TAG, "External storage not mounted. State: " + state);
                return null;
            }

            return downloadsDir;

        } catch (Exception e) {
            Log.e(TAG, "Error getting Downloads directory: " + e.getMessage(), e);
            return null;
        }
    }

    /**
     * Get filename from HTTP response Content-Disposition header
     * Falls back to a default name if header is not present
     * 
     * @param contentDisposition Header value from response
     * @param defaultFileName Default filename to use
     * @return Extracted or default filename
     */
    public static String getFileNameFromHeader(String contentDisposition, String defaultFileName) {
        if (contentDisposition != null && !contentDisposition.isEmpty()) {
            try {
                // Extract filename from: attachment; filename="Exam_Seating_19-01-2026_FN.pdf"
                String[] parts = contentDisposition.split("filename=");
                if (parts.length > 1) {
                    String fileName = parts[1].replace("\"", "").trim();
                    if (!fileName.isEmpty()) {
                        return fileName;
                    }
                }
            } catch (Exception e) {
                Log.e(TAG, "Error parsing Content-Disposition header: " + e.getMessage());
            }
        }
        return defaultFileName;
    }
}
