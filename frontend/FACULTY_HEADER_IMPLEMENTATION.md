# Faculty Login & Dynamic Header Implementation Guide

## Overview
This implementation ensures that faculty name and email are:
- Saved after successful login
- Displayed dynamically across all faculty activities
- Consistent and persistent throughout the session
- Cleared on logout

---

## 1. SAMPLE LOGIN API RESPONSE

### Success Response (teacher_login.php)
```json
{
  "success": true,
  "message": "Login successful",
  "teacher": {
    "id": "12",
    "name": "Dr. Rajesh Kumar",
    "email": "rajesh.kumar@school.edu",
    "department": "Computer Science",
    "profile_image": "uploads/faculty/prof_12_1706800000.jpg"
  }
}
```

---

## 2. FILE STRUCTURE

### Created Files:
1. **SessionManager.java** - Stores/retrieves faculty data from SharedPreferences
2. **HeaderHelper.java** - Utility to load header in any activity
3. **Updated Files:**
   - TeacherLogin.java - Saves data after login
   - MLAttendanceActivity.java - Loads and displays header

---

## 3. STEP-BY-STEP IMPLEMENTATION

### Step 1: TeacherLogin.java - Save Faculty Data
```java
@Override
public void onSuccess(LoginResponse resp) {
    if (resp != null && resp.isSuccess()) {
        LoginResponse.Teacher teacher = resp.getTeacher();
        if (teacher != null) {
            // Save using SessionManager (single call!)
            SessionManager sessionManager = new SessionManager(TeacherLogin.this);
            sessionManager.saveFacultySession(
                teacher.getId(),              // faculty_id
                teacher.getName(),            // faculty_name → used in header
                teacher.getEmail(),           // faculty_email → used in header
                teacher.getDepartment(),      // department
                teacher.getProfileImage()     // profile_image
            );
            
            // Navigate to next screen
            Intent intent = new Intent(TeacherLogin.this, MLAttendanceActivity.class);
            startActivity(intent);
            finish();
        }
    }
}
```

### Step 2: MLAttendanceActivity.java (or any faculty activity) - Load Header
```java
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.ml_attendance_activity);
    
    // ===== LOAD FACULTY HEADER =====
    SessionManager sessionManager = new SessionManager(this);
    String facultyName = sessionManager.getFacultyName();      // "Dr. Rajesh Kumar"
    String facultyEmail = sessionManager.getFacultyEmail();    // "rajesh.kumar@school.edu"
    
    // Update TextViews
    TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
    TextView adminEmail = findViewById(R.id.adminEmail);
    adminWelcomeText.setText("Welcome, " + facultyName);
    adminEmail.setText(facultyEmail);
    
    // Rest of onCreate...
}
```

### Step 3: XML Layout - Header Section
```xml
<!-- Header with dynamic faculty name and email -->
<RelativeLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="10dp"
    android:layout_marginBottom="20dp">

    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_centerVertical="true"
        android:orientation="vertical">

        <!-- Faculty Name: "Welcome, Dr. Rajesh Kumar" -->
        <TextView
            android:id="@+id/adminWelcomeText"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Welcome, Faculty"
            android:textColor="#1A1A1A"
            android:textSize="22sp"
            android:textStyle="bold" />

        <!-- Faculty Email: "rajesh.kumar@school.edu" -->
        <TextView
            android:id="@+id/adminEmail"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:text="faculty@findmyseat.com"
            android:textColor="#757575"
            android:textSize="14sp" />
    </LinearLayout>

    <!-- Profile Icon -->
    <ImageView
        android:id="@+id/profileIcon"
        android:layout_width="60dp"
        android:layout_height="60dp"
        android:layout_alignParentEnd="true"
        android:layout_centerVertical="true"
        android:background="@drawable/circle_bg"
        android:padding="12dp"
        android:src="@drawable/baseline_account_circle_24"
        app:tint="#77C8EF"
        android:scaleType="centerInside" />
</RelativeLayout>
```

---

## 4. QUICK REFERENCE: USING SESSIONMANAGER

### Save Session (in TeacherLogin.java after login success)
```java
SessionManager sessionManager = new SessionManager(context);
sessionManager.saveFacultySession(id, name, email, dept, profileImage);
```

### Get Faculty Name (in any activity)
```java
SessionManager sessionManager = new SessionManager(context);
String name = sessionManager.getFacultyName(); // Returns: "Dr. Rajesh Kumar"
```

### Get Faculty Email (in any activity)
```java
SessionManager sessionManager = new SessionManager(context);
String email = sessionManager.getFacultyEmail(); // Returns: "rajesh.kumar@school.edu"
```

### Clear Session on Logout
```java
SessionManager sessionManager = new SessionManager(context);
sessionManager.logout(); // Clears all data
```

---

## 5. BEST PRACTICE: APPLY TO ALL FACULTY ACTIVITIES

To keep the header consistent across all faculty pages (Faculty_page, MLAttendanceActivity, etc.):

### Option A: Manual in Each Activity
```java
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.your_layout);
    
    // Load header in every activity with this code
    SessionManager sessionManager = new SessionManager(this);
    TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
    TextView adminEmail = findViewById(R.id.adminEmail);
    adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
    adminEmail.setText(sessionManager.getFacultyEmail());
}
```

### Option B: Use HeaderHelper (RECOMMENDED)
```java
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.your_layout);
    
    // One-line solution!
    HeaderHelper.loadFacultyHeader(this);
}
```

---

## 6. DATA FLOW DIAGRAM

```
TeacherLogin Activity
       ↓ (User logs in with email/password)
API Call: teacher_login.php
       ↓ (Returns: id, name, email, department, profile_image)
SessionManager.saveFacultySession()
       ↓ (Data saved to SharedPreferences: FacultySession)
Navigate to MLAttendanceActivity
       ↓ (or any other faculty activity)
SessionManager.getFacultyName() → "Dr. Rajesh Kumar"
SessionManager.getFacultyEmail() → "rajesh.kumar@school.edu"
       ↓
Display in TextViews:
  - "Welcome, Dr. Rajesh Kumar"
  - "rajesh.kumar@school.edu"
```

---

## 7. KEY POINTS

✅ **Single Source of Truth**: All data comes from SessionManager
✅ **Persistent**: Data survives activity restarts (saved in SharedPreferences)
✅ **Easy to Update**: Faculty name/email update in one place
✅ **Logout Clean**: SessionManager.logout() clears all data
✅ **Reusable**: Use HeaderHelper.loadFacultyHeader() in any activity
✅ **Type-Safe**: No string keys scattered across code

---

## 8. TESTING CHECKLIST

- [ ] Login with faculty credentials
- [ ] Verify faculty name displays correctly in header
- [ ] Verify faculty email displays correctly in header
- [ ] Navigate to different activities and check header persists
- [ ] Logout and verify data is cleared
- [ ] Login again and verify new data loads correctly
- [ ] Check SharedPreferences in Device File Explorer (if testing locally)

---

## 9. EXAMPLE LOGIN RESPONSE

```json
{
  "success": true,
  "message": "Login successful",
  "teacher": {
    "id": "12",
    "name": "Dr. Rajesh Kumar",
    "email": "rajesh.kumar@school.edu",
    "department": "Computer Science",
    "profile_image": "uploads/faculty/prof_12.jpg"
  }
}
```

Will be saved as:
```
SharedPreferences "FacultySession" {
  faculty_name: "Dr. Rajesh Kumar"
  faculty_email: "rajesh.kumar@school.edu"
  faculty_id: "12"
  department: "Computer Science"
  profile_image: "uploads/faculty/prof_12.jpg"
  is_logged_in: true
}
```

And displayed as:
```
TextView: "Welcome, Dr. Rajesh Kumar"
TextView: "rajesh.kumar@school.edu"
```

---

## 10. FILES SUMMARY

| File | Purpose |
|------|---------|
| SessionManager.java | Save/retrieve faculty data from SharedPreferences |
| HeaderHelper.java | One-line utility to load header in any activity |
| TeacherLogin.java | Save data after successful login |
| MLAttendanceActivity.java | Load and display faculty header |
| ml_attendance_activity.xml | Layout with TextViews for name/email |

---

**Implementation Complete!** Your faculty login now saves and displays dynamic data across all activities. ✅
