package com.example.mysample;

public class Seat {
    private String tableNumber;
    private String[] seatNumbers;

    public Seat(String tableNumber, String[] seatNumbers) {
        this.tableNumber = tableNumber;
        this.seatNumbers = seatNumbers;
    }

    public String getTableNumber() {
        return tableNumber;
    }

    public String[] getSeatNumbers() {
        return seatNumbers;
    }
}
