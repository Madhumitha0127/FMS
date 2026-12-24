package com.example.mysample.models;

import android.os.Parcel;
import android.os.Parcelable;

import java.util.List;

public class TableModel implements Parcelable {
    public int tableNo;
    public List<SeatModel> seats;

    public TableModel(int tableNo, List<SeatModel> seats) {
        this.tableNo = tableNo;
        this.seats = seats;
    }

    protected TableModel(Parcel in) {
        tableNo = in.readInt();
        seats = in.createTypedArrayList(SeatModel.CREATOR);
    }

    public static final Creator<TableModel> CREATOR = new Creator<TableModel>() {
        @Override
        public TableModel createFromParcel(Parcel in) {
            return new TableModel(in);
        }

        @Override
        public TableModel[] newArray(int size) {
            return new TableModel[size];
        }
    };

    @Override
    public int describeContents() {
        return 0;
    }

    @Override
    public void writeToParcel(Parcel dest, int flags) {
        dest.writeInt(tableNo);
        dest.writeTypedList(seats);
    }
}
