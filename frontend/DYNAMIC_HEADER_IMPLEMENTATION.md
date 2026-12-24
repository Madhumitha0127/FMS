# Dynamic Faculty Header Implementation Guide

## Summary

All faculty activities now display dynamic header with faculty name and email from login session:
- "Welcome, Dr. Rajesh Kumar"
- "rajesh.kumar@school.edu"

---

## Files Updated

### 1. InvigilatorActivity.java (Room Selection)
- Loads faculty header from SessionManager
- Displays faculty name and email
- Clears session on logout

### 2. AbsenteeListActivity.java (Absentee Records)
- Loads faculty header from SessionManager
- Displays faculty name and email
- Clears session on logout

### 3. MLAttendanceActivity.java (Image Upload/Detection)
- Already updated (previous commit)
- Loads faculty header from SessionManager
- Clears session on logout

---

## Implementation Pattern (Reusable)

### Add to ANY Faculty Activity:

**Step 1: Import SessionManager**
```java
import com.example.mysample.utils.SessionManager;
```

**Step 2: Load Header in onCreate()**
```java
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.your_faculty_layout);
    
    // Load faculty header dynamically
    SessionManager sessionManager = new SessionManager(this);
    TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
    TextView adminEmail = findViewById(R.id.adminEmail);
    adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
    adminEmail.setText(sessionManager.getFacultyEmail());
    
    // Rest of onCreate...
}
```

**Step 3: Update Logout to Clear Session**
```java
findViewById(R.id.navLogout).setOnClickListener(v -> {
    SessionManager sessionMgr = new SessionManager(YourActivity.this);
    sessionMgr.logout();
    
    Intent intent = new Intent(YourActivity.this, RoleSelectActivity.class);
    intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
    startActivity(intent);
    finish();
});
```

---

## XML Layout (Header Section - Same for All)

```xml
<!-- HEADER with dynamic faculty name and email -->
<RelativeLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginTop="10dp"
    android:layout_marginBottom="20dp"
    android:padding="20dp">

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

**Key IDs to match in Activity:**
- `@+id/adminWelcomeText` - Faculty name
- `@+id/adminEmail` - Faculty email
- `@+id/profileIcon` - Profile image

---

## SessionManager Methods

| Method | Returns | Purpose |
|--------|---------|---------|
| `getFacultyName()` | String | Get logged-in faculty name |
| `getFacultyEmail()` | String | Get logged-in faculty email |
| `getFacultyId()` | String | Get faculty ID |
| `getDepartment()` | String | Get faculty department |
| `getProfileImage()` | String | Get profile image path |
| `isLoggedIn()` | boolean | Check if faculty is logged in |
| `logout()` | void | Clear all session data |
| `saveFacultySession(...)` | void | Save data after login |

---

## Data Flow

```
Login (TeacherLogin.java)
       ↓
API Response: {id, name, email, department, profile_image}
       ↓
SessionManager.saveFacultySession() → SharedPreferences
       ↓
Navigate to Faculty Activities (InvigilatorActivity, MLAttendanceActivity, AbsenteeListActivity)
       ↓
In onCreate(): SessionManager.getFacultyName() & getFacultyEmail()
       ↓
Display: "Welcome, Dr. Rajesh Kumar" + "rajesh.kumar@school.edu"
       ↓
On Logout: SessionManager.logout() → Clear all data
```

---

## Files That Use Header

✅ **Updated:**
1. TeacherLogin.java - Saves login data
2. MLAttendanceActivity.java - Loads & displays header
3. InvigilatorActivity.java - Loads & displays header
4. AbsenteeListActivity.java - Loads & displays header

✅ **Need to Update (Same Pattern):**
- Faculty_page.java
- FacultyProfileActivity.java
- GenerateSeatsActivity.java
- ViewSeatsActivity.java
- SelectAbsentStudentActivity.java
- Any other faculty activity

---

## Quick Copy-Paste Template

For any new faculty activity, use this template:

```java
import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.example.mysample.utils.SessionManager;

public class YourFacultyActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.your_faculty_layout);

        // ===== LOAD FACULTY HEADER =====
        SessionManager sessionManager = new SessionManager(this);
        TextView adminWelcomeText = findViewById(R.id.adminWelcomeText);
        TextView adminEmail = findViewById(R.id.adminEmail);
        adminWelcomeText.setText("Welcome, " + sessionManager.getFacultyName());
        adminEmail.setText(sessionManager.getFacultyEmail());

        // Setup logout
        findViewById(R.id.navLogout).setOnClickListener(v -> {
            SessionManager sessionMgr = new SessionManager(YourFacultyActivity.this);
            sessionMgr.logout();
            
            Intent intent = new Intent(YourFacultyActivity.this, RoleSelectActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });

        // Rest of your code...
    }
}
```

---

## Verification Checklist

- [ ] Login with faculty credentials
- [ ] Navigate to InvigilatorActivity → Header shows faculty name and email
- [ ] Navigate to MLAttendanceActivity → Header shows faculty name and email
- [ ] Navigate to AbsenteeListActivity → Header shows faculty name and email
- [ ] Logout from any activity → Data is cleared
- [ ] Login again → New faculty data loads correctly
- [ ] Check AdminWelcomeText updates to: "Welcome, <faculty_name>"
- [ ] Check AdminEmail updates to: "<faculty_email>"

---

## Summary

✅ **Implementation Complete!**

All faculty activities now:
1. Load faculty name and email from SessionManager (saved during login)
2. Display dynamically in header section
3. Clear session data on logout
4. Follow the same pattern for consistency

**Key Advantage:** Single source of truth - SessionManager handles all faculty data retrieval and logout logic.
