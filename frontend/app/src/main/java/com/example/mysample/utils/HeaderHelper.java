package com.example.mysample.utils;

import android.app.Activity;
import android.widget.TextView;
import com.example.mysample.R;

/**
 * HeaderHelper - Utility class to load faculty header dynamically across all activities
 * 
 * Usage:
 * In your Activity's onCreate():
 *    HeaderHelper.loadFacultyHeader(this);
 * 
 * This keeps the "Welcome, Faculty Name" and "Faculty Email" consistent across all screens
 */
public class HeaderHelper {
    
    /**
     * Load and display faculty header data from SessionManager
     * Call this in any activity that has adminWelcomeText and adminEmail TextViews
     * 
     * @param activity The current activity context
     */
    public static void loadFacultyHeader(Activity activity) {
        try {
            SessionManager sessionManager = new SessionManager(activity);
            
            TextView adminWelcomeText = activity.findViewById(R.id.adminWelcomeText);
            TextView adminEmail = activity.findViewById(R.id.adminEmail);
            
            if (adminWelcomeText != null && adminEmail != null) {
                String facultyName = sessionManager.getFacultyName();
                String facultyEmail = sessionManager.getFacultyEmail();
                
                adminWelcomeText.setText("Welcome, " + facultyName);
                adminEmail.setText(facultyEmail);
            }
        } catch (Exception e) {
            android.util.Log.e("HeaderHelper", "Error loading faculty header", e);
        }
    }
}
