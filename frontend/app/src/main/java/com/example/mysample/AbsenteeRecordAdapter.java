package com.example.mysample;

import android.content.Context;
import android.net.Uri;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.squareup.picasso.Picasso;

import java.util.ArrayList;

public class AbsenteeRecordAdapter extends RecyclerView.Adapter<AbsenteeRecordAdapter.ViewHolder> {

    private final Context context;
    private final ArrayList<AbsenteeRecord> absenteeRecords;

    public AbsenteeRecordAdapter(Context context, ArrayList<AbsenteeRecord> absenteeRecords) {
        this.context = context;
        this.absenteeRecords = absenteeRecords;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_absentee_record, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        AbsenteeRecord record = absenteeRecords.get(position);

        holder.tvRoom.setText("Room " + record.getRoom());
        holder.tvExamDate.setText("Exam Date " + record.getExamDate());
        holder.tvSession.setText("session " + record.getSession());

        if (record.getImageUri1() != null && !record.getImageUri1().isEmpty()) {
            Picasso.get().load(Uri.parse(record.getImageUri1())).into(holder.ivPreview1);
            holder.tvPreview1Label.setVisibility(View.GONE);
        } else {
            holder.tvPreview1Label.setVisibility(View.VISIBLE);
        }

        if (record.getImageUri2() != null && !record.getImageUri2().isEmpty()) {
            Picasso.get().load(Uri.parse(record.getImageUri2())).into(holder.ivPreview2);
            holder.tvPreview2Label.setVisibility(View.GONE);
        } else {
            holder.tvPreview2Label.setVisibility(View.VISIBLE);
        }

        StringBuilder absentStudentsText = new StringBuilder();
        for (String rollNumber : record.getAbsentRollNumbers()) {
            absentStudentsText.append(rollNumber).append(", ");
        }
        // Remove trailing comma and space
        if (absentStudentsText.length() > 2) {
            absentStudentsText.setLength(absentStudentsText.length() - 2);
        }
        holder.tvAbsentStudents.setText(absentStudentsText.toString());
    }

    @Override
    public int getItemCount() {
        return absenteeRecords.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvRoom, tvExamDate, tvSession, tvAbsentStudents, tvPreview1Label, tvPreview2Label;
        ImageView ivPreview1, ivPreview2;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvRoom = itemView.findViewById(R.id.tvRoom);
            tvExamDate = itemView.findViewById(R.id.tvExamDate);
            tvSession = itemView.findViewById(R.id.tvSession);
            ivPreview1 = itemView.findViewById(R.id.ivPreview1);
            ivPreview2 = itemView.findViewById(R.id.ivPreview2);
            tvPreview1Label = itemView.findViewById(R.id.tvPreview1Label);
            tvPreview2Label = itemView.findViewById(R.id.tvPreview2Label);
            tvAbsentStudents = itemView.findViewById(R.id.tvAbsentStudents);
        }
    }
}
