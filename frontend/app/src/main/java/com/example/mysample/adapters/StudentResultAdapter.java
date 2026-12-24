package com.example.mysample.adapters;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.mysample.R;
import com.example.mysample.models.StudentSeat;

import java.util.List;

public class StudentResultAdapter extends RecyclerView.Adapter<StudentResultAdapter.VH> {

    private List<StudentSeat> items;

    public StudentResultAdapter(List<StudentSeat> items) {
        this.items = items;
    }

    public void setItems(List<StudentSeat> items) {
        this.items = items;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_student_result, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        StudentSeat s = items.get(position);
        holder.roll.setText(s.roll != null ? s.roll : "");
        // Hide department display - only show roll, room, and seat
        holder.dept.setText("");
        holder.room.setText("Room Number: " + (s.room != null ? s.room : ""));
        holder.seat.setText("Seat: " + (s.seatNo != null ? s.seatNo : ""));
        holder.subject.setText("Subject Code: " + (s.subjectCode != null ? s.subjectCode : ""));
    }

    @Override
    public int getItemCount() {
        return items == null ? 0 : items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        TextView roll, dept, room, seat, subject;
        VH(@NonNull View itemView) {
            super(itemView);
            roll = itemView.findViewById(R.id.itemRoll);
            dept = itemView.findViewById(R.id.itemDept);
            room = itemView.findViewById(R.id.itemRoom);
            seat = itemView.findViewById(R.id.itemSeat);
            subject = itemView.findViewById(R.id.itemSubject);
        }
    }
}
