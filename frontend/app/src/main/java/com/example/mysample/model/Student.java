package com.example.mysample.model;

public class Student {
    public int id;
    public String full_name;
    public String roll_no;
    public String department;
    public String year;
    public String email;
    public String password;

    public Student(int id, String full_name, String roll_no, String department, String year, String email) {
        this.id = id;
        this.full_name = full_name;
        this.roll_no = roll_no;
        this.department = department;
        this.year = year;
        this.email = email;
    }

    public Student() {
    }

    @Override
    public String toString() {
        return "Student{" +
                "id=" + id +
                ", full_name='" + full_name + '\'' +
                ", roll_no='" + roll_no + '\'' +
                ", department='" + department + '\'' +
                ", year='" + year + '\'' +
                ", email='" + email + '\'' +
                '}';
    }
}
