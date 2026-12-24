package com.example.mysample.models;

import com.google.gson.annotations.SerializedName;

public class LoginRequest {
    @SerializedName("roll_no")
    private String rollNo;

    @SerializedName("email")
    private String email;

    @SerializedName("password")
    private String password;

    public LoginRequest() {}

    public LoginRequest(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public LoginRequest(String rollNo, String email, String password) {
        this.rollNo = rollNo;
        this.email = email;
        this.password = password;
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
