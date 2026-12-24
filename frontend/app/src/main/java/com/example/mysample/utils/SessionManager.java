package com.example.mysample.utils;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * Session Manager for Faculty Login
 * Centralized management of faculty session data
 * Keeps header data (name, email) consistent across all faculty activities
 * 
 * ⚠️ IMPORTANT: Always clear old session before saving new login to prevent data mixing
 */
public class SessionManager {
    private static final String PREF_NAME = "FacultyPrefs";  // ✅ UNIFIED preference name
    private static final String KEY_FACULTY_ID = "teacher_id";  // ✅ Matches FacultyProfileActivity
    private static final String KEY_FACULTY_NAME = "full_name";  // ✅ Matches FacultyProfileActivity
    private static final String KEY_FACULTY_EMAIL = "email";  // ✅ Matches FacultyProfileActivity
    private static final String KEY_DEPARTMENT = "department";  // ✅ Matches FacultyProfileActivity
    private static final String KEY_PROFILE_IMAGE = "profile_image";  // ✅ Matches FacultyProfileActivity
    private static final String KEY_IS_LOGGED_IN = "is_logged_in";

    private SharedPreferences sharedPreferences;
    private SharedPreferences.Editor editor;

    public SessionManager(Context context) {
        this.sharedPreferences = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        this.editor = sharedPreferences.edit();
    }

    /**
     * CLEAR OLD SESSION BEFORE NEW LOGIN
     * ⚠️ Must be called BEFORE saveFacultySession() to prevent old data mixing
     * Clears all old faculty session data
     */
    public void clearOldSession() {
        editor.clear();
        editor.apply();
    }

    /**
     * Save faculty session after successful login
     * ⚠️ IMPORTANT: Call clearOldSession() FIRST to avoid data mixing
     * Called from TeacherLogin.java when login API returns success
     */
    public void saveFacultySession(String facultyId, String facultyName, String email, String department, String profileImage) {
        // Save all faculty data
        editor.putString(KEY_FACULTY_ID, facultyId != null ? facultyId : "");
        editor.putString(KEY_FACULTY_NAME, facultyName != null ? facultyName : "Faculty");
        editor.putString(KEY_FACULTY_EMAIL, email != null ? email : "");
        editor.putString(KEY_DEPARTMENT, department != null ? department : "");
        editor.putString(KEY_PROFILE_IMAGE, profileImage != null ? profileImage : "");
        editor.putBoolean(KEY_IS_LOGGED_IN, true);
        editor.apply();
    }

    // ==================== GETTERS ====================

    public String getFacultyId() {
        return sharedPreferences.getString(KEY_FACULTY_ID, "");
    }

    /**
     * Get faculty name for header display
     * Used in: "Welcome, <facultyName>"
     */
    public String getFacultyName() {
        return sharedPreferences.getString(KEY_FACULTY_NAME, "Faculty");
    }

    /**
     * Get faculty email for header display
     * Used in: "<facultyEmail>"
     */
    public String getFacultyEmail() {
        return sharedPreferences.getString(KEY_FACULTY_EMAIL, "faculty@example.com");
    }

    public String getDepartment() {
        return sharedPreferences.getString(KEY_DEPARTMENT, "");
    }

    public String getProfileImage() {
        return sharedPreferences.getString(KEY_PROFILE_IMAGE, "");
    }

    public boolean isLoggedIn() {
        return sharedPreferences.getBoolean(KEY_IS_LOGGED_IN, false);
    }

    /**
     * Logout: Clear all faculty session data
     * ✅ Clears from correct preference name now
     * Called when faculty clicks logout button
     */
    public void logout() {
        editor.clear();
        editor.apply();
    }

    /**
     * Update profile image path (useful when profile photo is changed)
     */
    public void updateProfileImage(String profileImagePath) {
        editor.putString(KEY_PROFILE_IMAGE, profileImagePath);
        editor.apply();
    }

    /**
     * Update faculty name (if needed)
     */
    public void updateFacultyName(String facultyName) {
        editor.putString(KEY_FACULTY_NAME, facultyName);
        editor.apply();
    }
}

