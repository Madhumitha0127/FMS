package com.example.mysample.models;

import android.os.Parcel;
import android.os.Parcelable;

public class SeatModel implements Parcelable {
    public String rollNo;
    public String department;
    public String subject;
    public int seatIndex;

    public SeatModel(String rollNo, String department, String subject, int seatIndex) {
        this.rollNo = rollNo;
        this.department = department;
        this.subject = subject;
        this.seatIndex = seatIndex;
    }

    protected SeatModel(Parcel in) {
        rollNo = in.readString();
        department = in.readString();
        subject = in.readString();
        seatIndex = in.readInt();
    }

    public static final Creator<SeatModel> CREATOR = new Creator<SeatModel>() {
        @Override
        public SeatModel createFromParcel(Parcel in) {
            return new SeatModel(in);
        }

        @Override
        public SeatModel[] newArray(int size) {
            return new SeatModel[size];
        }
    };

    @Override
    public int describeContents() {
        return 0;
    }

    @Override
    public void writeToParcel(Parcel dest, int flags) {
        dest.writeString(rollNo);
        dest.writeString(department);
        dest.writeString(subject);
        dest.writeInt(seatIndex);
    }
}
