package com.example.mysample.models;

import com.google.gson.annotations.SerializedName;

public class LoginResponse {
    @SerializedName(value = "success", alternate = {"status"})
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("student")
    private Student student;

    @SerializedName("teacher")
    private Teacher teacher;

    @SerializedName("data")
    private Data data;

    public LoginResponse() {
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Teacher getTeacher() {
        return teacher;
    }

    public void setTeacher(Teacher teacher) {
        this.teacher = teacher;
    }

    // Generic getData() for faculty profile - returns Teacher data
    public Teacher getData() {
        return teacher;
    }

    public Data getDataObject() {
        return data;
    }

    public void setDataObject(Data data) {
        this.data = data;
    }

    // Helper methods for student profile compatibility
    public int getId() {
        if (data != null) return data.id;
        if (student != null) return Integer.parseInt(student.id);
        if (teacher != null) return Integer.parseInt(teacher.id);
        return 0;
    }

    public String getFullName() {
        if (data != null) return data.fullName;
        if (student != null) return student.name;
        if (teacher != null) return teacher.name;
        return "";
    }

    public String getEmail() {
        if (data != null) return data.email;
        if (student != null) return student.email;
        if (teacher != null) return teacher.email;
        return "";
    }

    public String getDepartment() {
        if (data != null) return data.department;
        if (student != null) return student.department;
        if (teacher != null) return teacher.department;
        return "";
    }

    public String getYear() {
        if (data != null) return data.year;
        if (student != null) return student.year;
        return "";
    }

    public String getProfileImage() {
        if (data != null) return data.profileImage;
        if (student != null) return student.profileImage;
        if (teacher != null) return teacher.profileImage;
        return "";
    }

    // Inner class for generic profile data (from student_get_profile.php)
    public static class Data {
        @SerializedName("id")
        private int id;

        @SerializedName("full_name")
        private String fullName;

        @SerializedName("roll_no")
        private String rollNo;

        @SerializedName("email")
        private String email;

        @SerializedName("department")
        private String department;

        @SerializedName("year")
        private String year;

        @SerializedName("profile_image")
        private String profileImage;

        public int getId() { return id; }
        public void setId(int id) { this.id = id; }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getRollNo() { return rollNo; }
        public void setRollNo(String rollNo) { this.rollNo = rollNo; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }

        public String getYear() { return year; }
        public void setYear(String year) { this.year = year; }

        public String getProfileImage() { return profileImage; }
        public void setProfileImage(String profileImage) { this.profileImage = profileImage; }
    }

    // Inner class for Student
    public static class Student {
        @SerializedName("id")
        private String id;

        @SerializedName("roll_no")
        private String rollNo;

        @SerializedName("email")
        private String email;

        @SerializedName("full_name")
        private String name;

        @SerializedName("department")
        private String department;

        @SerializedName("year")
        private String year;

        @SerializedName("profile_image")
        private String profileImage;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getRollNo() {
            return rollNo;
        }

        public void setRollNo(String rollNo) {
            this.rollNo = rollNo;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public String getYear() {
            return year;
        }

        public void setYear(String year) {
            this.year = year;
        }

        public String getProfileImage() {
            return profileImage;
        }

        public void setProfileImage(String profileImage) {
            this.profileImage = profileImage;
        }
    }

    // Inner class for Teacher
    public static class Teacher {
        @SerializedName("id")
        private String id;

        @SerializedName("full_name")
        private String name;

        @SerializedName("department")
        private String department;

        @SerializedName("email")
        private String email;

        @SerializedName("profile_image")
        private String profileImage;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getProfileImage() {
            return profileImage;
        }

        public void setProfileImage(String profileImage) {
            this.profileImage = profileImage;
        }
    }
}
