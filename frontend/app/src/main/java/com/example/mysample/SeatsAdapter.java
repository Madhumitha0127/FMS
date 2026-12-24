package com.example.mysample;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class SeatsAdapter extends RecyclerView.Adapter<SeatsAdapter.SeatViewHolder> {

    private List<Seat> seatList;

    public SeatsAdapter(List<Seat> seatList) {
        this.seatList = seatList;
    }

    @NonNull
    @Override
    public SeatViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_seat_table, parent, false);
        return new SeatViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull SeatViewHolder holder, int position) {
        Seat seat = seatList.get(position);
        holder.tableNumber.setText(seat.getTableNumber());
        String[] nums = seat.getSeatNumbers();
        if (nums != null) {
            if (nums.length > 0) holder.seat0.setText(nums[0]);
            if (nums.length > 1) holder.seat1.setText(nums[1]);
            if (nums.length > 2) holder.seat2.setText(nums[2]);
            if (nums.length > 3) holder.seat3.setText(nums[3]);
            if (nums.length > 4) holder.seat4.setText(nums[4]);
            if (nums.length > 5) holder.seat5.setText(nums[5]);
            if (nums.length > 6) holder.seat6.setText(nums[6]);
            if (nums.length > 7) holder.seat7.setText(nums[7]);
        }
    }

    @Override
    public int getItemCount() {
        return seatList.size();
    }

    static class SeatViewHolder extends RecyclerView.ViewHolder {
        TextView tableNumber, seat0, seat1, seat2, seat3, seat4, seat5, seat6, seat7;

        public SeatViewHolder(@NonNull View itemView) {
            super(itemView);
            tableNumber = itemView.findViewById(R.id.tableNumber);
            seat0 = itemView.findViewById(R.id.seat0);
            seat1 = itemView.findViewById(R.id.seat1);
            seat2 = itemView.findViewById(R.id.seat2);
            seat3 = itemView.findViewById(R.id.seat3);
            seat4 = itemView.findViewById(R.id.seat4);
            seat5 = itemView.findViewById(R.id.seat5);
            seat6 = itemView.findViewById(R.id.seat6);
            seat7 = itemView.findViewById(R.id.seat7);
        }
    }
}
