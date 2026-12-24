import { Link } from 'react-router-dom';
import { ArrowLeft, DoorOpen } from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card } from '../../components/ui';
import { ROOM_FLOORS } from '../../utils/constants';

export default function InvigilatorRoomsPage() {
  return (
    <AppShell
      title="Select Room Number"
      subtitle="Choose an exam hall to capture room images and record attendance"
    >
      <div className="mx-auto max-w-4xl space-y-6 animate-fade-in-up">
        <Card padding="lg" className="space-y-7">
          {ROOM_FLOORS.map((floor) => (
            <div key={floor.label}>
              <div className="mb-3 flex items-center gap-2">
                <DoorOpen className="h-4 w-4 text-brand-primary" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-slate">
                  {floor.label}
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {floor.rooms.map((room) => (
                  <Link
                    key={room}
                    to={`/faculty/attendance/${room}`}
                    className="flex h-16 items-center justify-center rounded-2xl bg-brand-primary text-lg font-extrabold text-white shadow-button transition-all hover:-translate-y-0.5 hover:bg-brand-primary-hover active:scale-[0.98]"
                  >
                    {room}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link to="/faculty/dashboard">
              <Button variant="outline" fullWidth leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
