package com.example.mysample;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class AbsentStudentAdapter extends RecyclerView.Adapter<AbsentStudentAdapter.ViewHolder> {

    private final List<String> studentList;
    private final int maxSelectionCount;
    private final List<Integer> selectedPositions = new ArrayList<>();

    public AbsentStudentAdapter(List<String> studentList, int maxSelectionCount) {
        this.studentList = studentList;
        this.maxSelectionCount = maxSelectionCount;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_absent_student, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        String studentId = studentList.get(position);
        holder.btnStudent.setText(studentId);
        holder.btnStudent.setSelected(selectedPositions.contains(position));

        holder.btnStudent.setOnClickListener(v -> {
            if (selectedPositions.contains(position)) {
                selectedPositions.remove(Integer.valueOf(position));
                holder.btnStudent.setSelected(false);
            } else {
                if (selectedPositions.size() < maxSelectionCount) {
                    selectedPositions.add(position);
                    holder.btnStudent.setSelected(true);
                } else {
                    Toast.makeText(v.getContext(), "You can only select " + maxSelectionCount + " students.", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    @Override
    public int getItemCount() {
        return studentList.size();
    }

    public List<String> getSelectedStudents() {
        List<String> selectedStudents = new ArrayList<>();
        for (int position : selectedPositions) {
            selectedStudents.add(studentList.get(position));
        }
        return selectedStudents;
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        Button btnStudent;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            btnStudent = itemView.findViewById(R.id.btnStudent);
        }
    }
}
