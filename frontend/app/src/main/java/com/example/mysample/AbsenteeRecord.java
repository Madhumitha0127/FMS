package com.example.mysample;

import java.util.ArrayList;

public class AbsenteeRecord {
    private String room;
    private String examDate;
    private String session;
    private String imageUri1;
    private String imageUri2;
    private ArrayList<String> absentRollNumbers;

    public AbsenteeRecord(String room, String examDate, String session, String imageUri1, String imageUri2, ArrayList<String> absentRollNumbers) {
        this.room = room;
        this.examDate = examDate;
        this.session = session;
        this.imageUri1 = imageUri1;
        this.imageUri2 = imageUri2;
        this.absentRollNumbers = absentRollNumbers;
    }

    public String getRoom() {
        return room;
    }

    public String getExamDate() {
        return examDate;
    }

    public String getSession() {
        return session;
    }

    public String getImageUri1() {
        return imageUri1;
    }

    public String getImageUri2() {
        return imageUri2;
    }

    public ArrayList<String> getAbsentRollNumbers() {
        return absentRollNumbers;
    }
}
