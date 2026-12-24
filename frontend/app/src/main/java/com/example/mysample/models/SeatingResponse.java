package com.example.mysample.models;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class SeatingResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("seat")
    private String seat;

    @SerializedName("seats")
    private List<Seating> seats;

    @SerializedName("layout")
    private Layout layout;

    @SerializedName("assignments")
    private List<AssignmentRoom> assignments;

    public SeatingResponse() {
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

    public String getSeat() {
        return seat;
    }

    public void setSeat(String seat) {
        this.seat = seat;
    }

    public List<Seating> getSeats() {
        return seats;
    }

    public void setSeats(List<Seating> seats) {
        this.seats = seats;
    }

    public Layout getLayout() {
        return layout;
    }

    public void setLayout(Layout layout) {
        this.layout = layout;
    }

    public List<AssignmentRoom> getAssignments() {
        return assignments;
    }

    public void setAssignments(List<AssignmentRoom> assignments) {
        this.assignments = assignments;
    }

    // Inner class for Seating
    public static class Seating {
        @SerializedName("roll_no")
        private String rollNo;

        @SerializedName("name")
        private String name;

        @SerializedName("seat")
        private String seat;

        @SerializedName("exam_code")
        private String examCode;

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

        public String getSeat() {
            return seat;
        }

        public void setSeat(String seat) {
            this.seat = seat;
        }

        public String getExamCode() {
            return examCode;
        }

        public void setExamCode(String examCode) {
            this.examCode = examCode;
        }
    }

    // Inner class for Layout
    public static class Layout {
        @SerializedName("rows")
        private int rows;

        @SerializedName("columns")
        private int columns;

        @SerializedName("seats")
        private List<String> seats;

        public int getRows() {
            return rows;
        }

        public void setRows(int rows) {
            this.rows = rows;
        }

        public int getColumns() {
            return columns;
        }

        public void setColumns(int columns) {
            this.columns = columns;
        }

        public List<String> getSeats() {
            return seats;
        }

        public void setSeats(List<String> seats) {
            this.seats = seats;
        }
    }

    // Representation of server 'assignments' -> rooms -> tables -> seats
    public static class AssignmentRoom {
        @SerializedName("room_id")
        private int roomId;

        @SerializedName("room_name")
        private String roomName;

        @SerializedName("tables")
        private List<AssignmentTable> tables;

        public int getRoomId() { return roomId; }
        public String getRoomName() { return roomName; }
        public List<AssignmentTable> getTables() { return tables; }
    }

    public static class AssignmentTable {
        @SerializedName("table_no")
        private int tableNo;

        @SerializedName("seats")
        private List<String> seats;

        public int getTableNo() { return tableNo; }
        public List<String> getSeats() { return seats; }
    }
}
