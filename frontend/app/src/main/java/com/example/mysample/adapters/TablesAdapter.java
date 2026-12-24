package com.example.mysample.adapters;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.example.mysample.R;
import com.example.mysample.models.SeatModel;
import com.example.mysample.models.TableModel;
import java.util.List;

public class TablesAdapter extends RecyclerView.Adapter<TablesAdapter.TableVH> {

    Context ctx; List<TableModel> tables;
    public TablesAdapter(Context ctx, List<TableModel> tables) { this.ctx = ctx; this.tables = tables; }

    @NonNull
    @Override
    public TableVH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(ctx).inflate(R.layout.item_seat_table, parent, false);
        return new TableVH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull TableVH holder, int position) {
        TableModel t = tables.get(position);
        holder.tableNumber.setText("Table " + t.tableNo);

        // clear all seats default
        holder.clearSeats();

        // Map seatIndex (0..7) to view ids in item_seat_table.xml
        for (SeatModel s : t.seats) {
            if (s == null) continue;
            String text = s.rollNo != null && !s.rollNo.isEmpty() ? s.rollNo : s.subject;
            holder.bindSeat(s.seatIndex, text);
        }
    }

    @Override public int getItemCount() { return tables == null ? 0 : tables.size(); }

    static class TableVH extends RecyclerView.ViewHolder {
        TextView tableNumber;
        TextView seat0, seat1, seat2, seat3, seat4, seat5, seat6, seat7;

        TableVH(@NonNull View itemView) {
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

        void clearSeats() {
            seat0.setText(""); seat1.setText(""); seat2.setText(""); seat3.setText("");
            seat4.setText(""); seat5.setText(""); seat6.setText(""); seat7.setText("");
        }

        void bindSeat(int index, String text) {
            if (text == null) text = "";
            switch (index) {
                case 0: seat0.setText(text); break;
                case 1: seat1.setText(text); break;
                case 2: seat2.setText(text); break;
                case 3: seat3.setText(text); break;
                case 4: seat4.setText(text); break;
                case 5: seat5.setText(text); break;
                case 6: seat6.setText(text); break;
                case 7: seat7.setText(text); break;
                default: break;
            }
        }
    }
}
