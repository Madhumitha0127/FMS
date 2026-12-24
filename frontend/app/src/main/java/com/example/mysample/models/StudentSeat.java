package com.example.mysample.models;

public class StudentSeat {
    public String roll;
    public String department;
    public String room;
    public String seatNo;
    public String subjectCode;

    public StudentSeat() {}

    public StudentSeat(String roll, String department, String room, String seatNo) {
        this.roll = roll;
        this.department = department;
        this.room = room;
        this.seatNo = seatNo;
    }

    public StudentSeat(String roll, String department, String room, String seatNo, String subjectCode) {
        this.roll = roll;
        this.department = department;
        this.room = room;
        this.seatNo = seatNo;
        this.subjectCode = subjectCode;
    }
}
