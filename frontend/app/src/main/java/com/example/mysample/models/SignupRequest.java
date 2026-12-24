package com.example.mysample.models;

import com.google.gson.annotations.SerializedName;

public class SignupRequest {
    @SerializedName("roll_no")
    private String rollNo;

    @SerializedName("full_name")
    private String name;

    @SerializedName("email")
    private String email;

    @SerializedName("password")
    private String password;

    @SerializedName("department")
    private String department;

    @SerializedName("year")
    private String year;

    @SerializedName("semester")
    private String semester;

    public SignupRequest() {
    }

    public SignupRequest(String rollNo, String name, String email, String password) {
        this.rollNo = rollNo;
        this.name = name;
        this.email = email;
        this.password = password;
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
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

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }
}
