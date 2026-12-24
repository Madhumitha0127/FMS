package com.example.mysample.models;

import android.os.Parcel;
import android.os.Parcelable;

import java.util.List;

public class RoomModel implements Parcelable {
    public String roomName;
    public int roomId;
    public List<TableModel> tables;

    public RoomModel(int roomId, String roomName, List<TableModel> tables) {
        this.roomId = roomId;
        this.roomName = roomName;
        this.tables = tables;
    }

    protected RoomModel(Parcel in) {
        roomName = in.readString();
        roomId = in.readInt();
        tables = in.createTypedArrayList(TableModel.CREATOR);
    }

    public static final Creator<RoomModel> CREATOR = new Creator<RoomModel>() {
        @Override
        public RoomModel createFromParcel(Parcel in) {
            return new RoomModel(in);
        }

        @Override
        public RoomModel[] newArray(int size) {
            return new RoomModel[size];
        }
    };

    @Override
    public int describeContents() {
        return 0;
    }

    @Override
    public void writeToParcel(Parcel dest, int flags) {
        dest.writeString(roomName);
        dest.writeInt(roomId);
        dest.writeTypedList(tables);
    }
}
