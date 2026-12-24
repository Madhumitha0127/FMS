# FIND MY SEAT — React + Vite Web Application

A responsive web counterpart to the **FIND MY SEAT** Android application (`com.example.mysample`), connected directly to the **existing PHP REST APIs** (`C:\xampp\htdocs\findseat1\findseat\api\`) and the **shared MySQL database** (`findseat`).

> **Zero modifications** were made to the Android application, PHP backend, or MySQL schema.

---

## 1. Project Overview

**FIND MY SEAT** manages examination hall seat allocation, invigilator attendance photo logs, absentee tracking, and instant student seat lookup. Both the Android app and this React web app read and write to the exact same backend and database.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite 6 |
| Styling | Tailwind CSS 3 (`#4BB4E6` primary, `#8FBFD6` secondary, sky-blue gradients) |
| Routing | React Router DOM 6 (lazy-loaded code-split routes) |
| HTTP Client | Axios (centralized client with PHP whitespace/JSON cleanup & error handling) |
| Icons | Lucide React |
| PDF Export | jsPDF (client-side landscape A4 room chart export) |
| Backend (existing) | PHP 8.x (`C:\xampp\htdocs\findseat1\findseat\api\`) |
| Database (existing) | MySQL / MariaDB (`findseat`) |

---

## 3. System Architecture

```
Existing Android App (Java / Retrofit)  ─┐
                                          ├─► Existing PHP REST APIs (/findseat1/findseat/api/) ─► Shared MySQL DB (findseat)
New React + Vite Web App (Axios / Proxy) ─┘
```

During local development, Vite proxies:
- `/findseat-api/*` → `http://localhost/findseat1/findseat/api/*`
- `/findseat-uploads/*` → `http://localhost/findseat1/findseat/uploads/*`

This avoids browser CORS errors without modifying any PHP file.

---

## 4. Folder Structure

```text
findseat-web-app/
├── public/assets/                 # Brand logos & role icons copied from Android drawables
├── src/
│   ├── components/ui/             # Button, Input, Select, Card, Modal, Avatar, Skeleton, EmptyState, LogoutDialog
│   ├── layouts/                   # AppShell (desktop sidebar + mobile bottom nav), AuthLayout
│   ├── pages/
│   │   ├── SplashPage.tsx
│   │   ├── PremiumPage.tsx
│   │   ├── RoleSelectPage.tsx
│   │   ├── auth/                  # FacultyLogin, FacultySignup, StudentLogin, StudentSignup, ForgotPassword
│   │   ├── faculty/               # Dashboard, GenerateSeats, ViewSeats, InvigilatorRooms, Attendance, SelectAbsent, AbsenteeList, Profile
│   │   └── student/               # StudentSearch, StudentResult, StudentProfile
│   ├── routes/ProtectedRoute.tsx
│   ├── services/                  # apiClient, authService, seatingService, profileService, attendanceService
│   ├── store/                     # AuthContext, ToastContext, SeatingContext
│   ├── types/index.ts
│   ├── utils/                     # constants, helpers, pdfExport
│   ├── App.tsx                    # Lazy-loaded routes
│   ├── index.css                  # Tailwind + gradients + print styles
│   └── main.tsx
├── .env / .env.example
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 5. Android ↔ Web Feature Comparison

| Android Screen | Web Route | Backend / Storage | Status |
|---|---|---|---|
| `SplashActivity` | `/` | — | Complete |
| `SubscriptionActivity` | `/premium` | Static UI (`₹100 / Month`) | Complete |
| `RoleSelectActivity` | `/role-select` | — | Complete |
| `TeacherLogin` | `/faculty/login` | `teacher_login.php` | Complete |
| `teacher_signup` | `/faculty/signup` | `teacher_signup.php` | Complete |
| `student_login` | `/student/login` | `student_login.php` | Complete |
| `student_register` | `/student/signup` | `student_signup.php` | Complete |
| `ForgotPassword` | `/forgot-password` | `forgotpassword.php` | Complete |
| `Faculty_page` | `/faculty/dashboard` | Session state | Complete |
| `GenerateSeatsActivity` | `/faculty/generate-seats` | `upload_csv.php` → `seating_generator.php` | Complete (uses real `teacher.id`) |
| `ViewSeatsActivity` | `/faculty/view-seats` | State + `get_generated_seats.php` + jsPDF | Complete |
| `InvigilatorActivity` | `/faculty/invigilator` | Rooms 201–208, 301–308, 401–408 | Complete |
| `MLAttendanceActivity` / `DialogStudentCountActivity` | `/faculty/attendance/:roomNo` | Optional `upload_attendance_images.php` + editable headcount | Complete (see limitations) |
| `SelectAbsentStudentActivity` | `/faculty/attendance/:roomNo/absentees` | `localStorage` (mirrors `AbsenteePrefs`) | Complete |
| `AbsenteeListActivity` | `/faculty/absentees` | `localStorage` (mirrors `AbsenteePrefs`) | Complete |
| `FacultyProfileActivity` | `/faculty/profile` | `faculty_get_profile.php`, `faculty_update_profile.php` | Complete |
| `StudentSearchActivity` | `/student/dashboard` | — | Complete |
| `StudentResultShowActivity` | `/student/result` | `student_search_seat.php` | Complete |
| `student_profile` | `/student/profile` | `student_get_profile.php`, `student_update_profile.php` | Complete |

---

## 6. API Integration Documentation

Every request matches the exact HTTP method, payload type, and parameter names of `C:\xampp\htdocs\findseat1\findseat\api\`:

| Endpoint | Method & Content-Type | Params | Response Flag |
|---|---|---|---|
| `teacher_login.php` | `POST` JSON | `email`, `password` | `status` |
| `teacher_signup.php` | `POST` JSON | `full_name`, `department`, `email`, `password` | `status` |
| `student_login.php` | `POST` JSON | `roll_no`, `password` | `status` |
| `student_signup.php` | `POST` JSON | `full_name`, `roll_no`, `department`, `year`, `email`, `password` | `status` |
| `forgotpassword.php` | `POST` JSON | `email`, `password` | `success` |
| `faculty_get_profile.php` | `POST` form-urlencoded | `email` | `success` |
| `faculty_update_profile.php` | `POST` multipart | `id`, `full_name`, `email`, `department`, optional `profile_image` | `success` |
| `update_faculty_profile_image.php` | `POST` multipart | `teacher_id`, `profile_image` | `success` |
| `student_get_profile.php` | `POST` JSON | `roll_no` | `success` |
| `student_update_profile.php` | `POST` multipart | `id`, `full_name`, `email`, `department`, `year`, `profile_image` | `success` |
| `upload_csv.php` | `POST` multipart | `csv_file`, `teacher_id`, `room_no`, `exam_date`, `session` | `status` |
| `seating_generator.php` | `POST` form-urlencoded | `upload_id`, `per_table` | `success` |
| `get_generated_seats.php` | `GET` query | `upload_id`, `room_no` | `status` |
| `student_search_seat.php` | `GET` query | `roll_no` | `success` |
| `upload_attendance_images.php` | `POST` multipart | `faculty_id`, `room_number`, `exam_date`, `session`, `image_front`, `image_back` | `status: "success"` |

---

## 7. Database Integration Overview

Shared MySQL database: **`findseat`**
- `students` — student auth & profile records (bcrypt passwords)
- `teachers` — faculty auth & profile records
- `csv_uploads` — uploaded exam CSV metadata (`teacher_id`, `exam_date`, `session`, `room_no`)
- `generated_seats` — seat assignments (`T{table}-R{row}C{col}`)
- `attendance_images` — uploaded front/back room photos

---

## 8. AI, SLM & RAG Details

- **No LLM, SLM, or RAG pipeline exists** in the original Android app or PHP backend; none was invented.
- The Android app contains an on-device **YOLOv8s** TensorFlow Lite model (`yolov8s_float16.tflite`, 22.5 MB) inside `MLAttendanceActivity.java`. On the web, photo previews, optional server photo upload, and an editable student count dialog are provided in its place.

---

## 9. Installation & Execution Instructions

1. Ensure **Apache** and **MySQL** are running in **XAMPP**, with the `findseat` database imported and PHP files at `C:\xampp\htdocs\findseat1\findseat\`.
2. Start the web app:
   ```bash
   cd findseat-web-app
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
4. *(Optional)* Copy/move this folder to `C:\2_2feb_app\web-app` if you want it alongside the Android folder.

### Environment Variables (`.env`)
```env
VITE_API_BASE_URL=/findseat-api
VITE_UPLOADS_BASE_URL=/findseat-uploads
VITE_PROXY_TARGET=http://localhost
```
For production hosting directly under Apache or another web server, set `VITE_API_BASE_URL` and `VITE_UPLOADS_BASE_URL` to your backend's full URL and run `npm run build`.

---

## 10. Known Backend Limitations (Preserved Untouched)

1. `teacher_login.php` uses `password_verify()` only — the seeded plaintext account `faculty@example.com` / `123456` cannot log in without hashing its password in MySQL (accounts registered via Signup work on both Android and Web).
2. `generate_pdf.php` fails on the server due to a missing `libs/fpdf/fpdf.php` library and outdated column names (`table_no`, `roll_no`). The web app exports PDFs client-side via `jsPDF`, matching Android's local `PdfDocument`.
3. `upload_attendance_images.php` binds `session` as an integer (`"ississ"` → stores `'0'`) and omits CORS headers; local dev routes through the Vite proxy.
4. `forgotpassword.php` updates passwords directly by email with no OTP verification, and has a leading blank line before `<?php` (handled cleanly by the Axios `transformResponse` parser).
5. `student_search_seat.php` queries `LIMIT 1` without sorting by latest `upload_id`.
6. Absentee lists are stored locally (`AbsenteePrefs` on Android, `localStorage` on Web) because there is no absentee table in MySQL.
7. `SubscriptionActivity` / `/premium` is a static promotional screen with no payment gateway.
8. Live end-to-end API testing requires Apache & MySQL running in XAMPP (not running during build verification).
