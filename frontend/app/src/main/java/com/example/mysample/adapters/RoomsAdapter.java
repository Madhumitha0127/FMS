package com.example.mysample.adapters;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.example.mysample.R;
import com.example.mysample.models.RoomModel;
import com.example.mysample.models.TableModel;
import java.util.List;

public class RoomsAdapter extends RecyclerView.Adapter<RoomsAdapter.RoomVH> {

    Context ctx;
    List<RoomModel> rooms;

    public RoomsAdapter(Context ctx, List<RoomModel> rooms) {
        this.ctx = ctx; this.rooms = rooms;
    }

    @NonNull
    @Override
    public RoomVH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(ctx).inflate(R.layout.room_item, parent, false);
        return new RoomVH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull RoomVH holder, int position) {
        RoomModel r = rooms.get(position);
        holder.tvRoomName.setText(r.roomName);

        // setup inner recycler for tables
        holder.rvTables.setLayoutManager(new LinearLayoutManager(ctx, LinearLayoutManager.VERTICAL, false));
        TablesAdapter ta = new TablesAdapter(ctx, r.tables);
        holder.rvTables.setAdapter(ta);
    }

    @Override
    public int getItemCount() { return rooms == null ? 0 : rooms.size(); }

    static class RoomVH extends RecyclerView.ViewHolder {
        TextView tvRoomName;
        RecyclerView rvTables;
        RoomVH(@NonNull View itemView) {
            super(itemView);
            tvRoomName = itemView.findViewById(R.id.tvRoomName);
            rvTables = itemView.findViewById(R.id.rvTables);
        }
    }
}
