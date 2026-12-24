import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Download,
  Printer,
  Search,
  Grid3X3,
  FileSpreadsheet,
  RefreshCw,
} from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Button, Card, EmptyState, Input, Skeleton } from '../../components/ui';
import { useSeating } from '../../store/SeatingContext';
import { useToast } from '../../store/ToastContext';
import { seatingService } from '../../services/seatingService';
import { getApiErrorMessage } from '../../services/apiClient';
import { exportSeatingToPdf } from '../../utils/pdfExport';
import {
  buildSeatGridFromOrder,
  cn,
  extractDeptCode,
  getDeptBadgeClass,
} from '../../utils/helpers';
import { TABLE_COLS, TABLE_ROWS } from '../../utils/constants';
import type { GeneratedTableLayout } from '../../types';

export default function ViewSeatsPage() {
  const { lastSeating } = useSeating();
  const toast = useToast();

  const [selectedRoomIdx, setSelectedRoomIdx] = useState(0);
  const [searchRoll, setSearchRoll] = useState('');
  const [lookupUploadId, setLookupUploadId] = useState('');
  const [lookupRoomNo, setLookupRoomNo] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [remoteTables, setRemoteTables] = useState<{
    uploadId: number;
    roomNo: string;
    tables: GeneratedTableLayout[];
  } | null>(null);

  const normalizedQuery = searchRoll.trim().toLowerCase();

  const activeRoom = useMemo(() => {
    if (!lastSeating || lastSeating.assignments.length === 0) return null;
    return lastSeating.assignments[selectedRoomIdx] || lastSeating.assignments[0];
  }, [lastSeating, selectedRoomIdx]);

  const handleLoadFromServer = async () => {
    const uid = Number(lookupUploadId);
    const rno = lookupRoomNo.trim();
    if (!uid || uid <= 0 || !rno) {
      toast.warning('Enter both Upload ID and Room No');
      return;
    }
    setLookupLoading(true);
    try {
      const resp = await seatingService.getGeneratedSeats(uid, rno);
      setRemoteTables({ uploadId: uid, roomNo: resp.room_no, tables: resp.tables });
      toast.success(`Loaded Room ${resp.room_no} from Upload #${uid}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to fetch room layout'));
    } finally {
      setLookupLoading(false);
    }
  };

  const handleExportPdf = () => {
    if (!lastSeating) return;
    try {
      exportSeatingToPdf(lastSeating);
      toast.success('PDF downloaded successfully!');
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <AppShell
      title="Generated Seats"
      subtitle={
        lastSeating
          ? `Exam seating arrangement • Upload #${lastSeating.uploadId}`
          : 'Inspect generated room layouts or load one by Upload ID'
      }
    >
      <div className="space-y-6 animate-fade-in-up">
        {/* Load existing layout from MySQL */}
        <Card padding="md" className="no-print">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Load Saved Upload ID (MySQL)"
                placeholder="e.g., 362"
                value={lookupUploadId}
                onChange={(e) => setLookupUploadId(e.target.value.replace(/\D/g, ''))}
              />
              <Input
                label="Room Number"
                placeholder="e.g., 201"
                value={lookupRoomNo}
                onChange={(e) => setLookupRoomNo(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                loading={lookupLoading}
                onClick={handleLoadFromServer}
                leftIcon={<RefreshCw className="h-4 w-4" />}
              >
                Fetch Room
              </Button>
              {remoteTables && (
                <Button variant="ghost" onClick={() => setRemoteTables(null)}>
                  Clear
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Loading skeleton */}
        {lookupLoading && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {[1, 2, 3, 4].map((k) => (
              <Skeleton key={k} className="h-64 w-full rounded-card" />
            ))}
          </div>
        )}

        {/* Remote room view loaded from get_generated_seats.php */}
        {!lookupLoading && remoteTables && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Loaded from Database
                </span>
                <h2 className="text-xl font-extrabold text-brand-navy">
                  Room {remoteTables.roomNo} (Upload #{remoteTables.uploadId})
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Printer className="h-4 w-4" />}
                onClick={() => window.print()}
                className="no-print"
              >
                Print View
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {remoteTables.tables.map((tbl) => (
                <Card key={tbl.table_no} padding="md">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-xl bg-brand-navy px-3 py-1 text-xs font-bold text-white">
                      Table {tbl.table_no}
                    </span>
                    <span className="text-xs text-brand-subtext">
                      {tbl.rows} × {tbl.cols} grid
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {tbl.seats.map((rowArr, rIdx) =>
                      rowArr.map((cell, cIdx) => {
                        const roll = cell?.roll || '';
                        const dept = extractDeptCode(roll);
                        const match =
                          normalizedQuery && roll.toLowerCase().includes(normalizedQuery);
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className={cn(
                              'rounded-xl border p-2 text-center transition-all',
                              roll
                                ? getDeptBadgeClass(dept)
                                : 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400',
                              match && 'ring-2 ring-brand-navy scale-[1.03] shadow-md'
                            )}
                          >
                            <p className="text-[10px] font-semibold opacity-70">
                              R{rIdx + 1}C{cIdx + 1}
                            </p>
                            <p className="mt-0.5 truncate text-xs font-bold">{roll || 'Empty'}</p>
                            {cell?.name && (
                              <p className="truncate text-[10px] opacity-75">{cell.name}</p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Latest generated seating view */}
        {!lookupLoading && !remoteTables && !lastSeating && (
          <EmptyState
            icon={<Grid3X3 className="h-7 w-7" />}
            title="No generated seating plan yet"
            description="Upload a CSV file on the Generate Seats page, or load an existing Upload ID + Room Number above."
            action={
              <Link to="/faculty/generate-seats">
                <Button leftIcon={<FileSpreadsheet className="h-4 w-4" />}>
                  Go to Generate Seats
                </Button>
              </Link>
            }
          />
        )}

        {!lookupLoading && !remoteTables && lastSeating && activeRoom && (
          <div className="space-y-5">
            {/* Summary bar */}
            <Card padding="md">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-bg-tint px-3 py-1.5 text-sm font-bold text-brand-navy">
                    <CalendarDays className="h-4 w-4 text-brand-primary" />
                    {lastSeating.examDate}
                  </span>
                  <span className="rounded-xl bg-brand-primary px-3 py-1.5 text-sm font-bold text-white">
                    {lastSeating.session}
                  </span>
                  <span className="text-sm font-medium text-brand-subtext">
                    {lastSeating.assignedCount} / {lastSeating.seatsAvailable} seats filled &bull;{' '}
                    {lastSeating.assignments.length} rooms
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 no-print">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Printer className="h-4 w-4" />}
                    onClick={() => window.print()}
                  >
                    Print
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Download className="h-4 w-4" />}
                    onClick={handleExportPdf}
                  >
                    Save PDF
                  </Button>
                </div>
              </div>

              {/* Search & room switcher */}
              <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between no-print">
                <div className="flex flex-wrap gap-2">
                  {lastSeating.assignments.map((room, idx) => (
                    <button
                      key={`${room.room_name}-${idx}`}
                      type="button"
                      onClick={() => setSelectedRoomIdx(idx)}
                      className={cn(
                        'rounded-xl px-3.5 py-2 text-sm font-bold transition-all',
                        selectedRoomIdx === idx
                          ? 'bg-brand-primary text-white shadow-button'
                          : 'bg-brand-bg-surface text-brand-slate hover:bg-brand-bg-tint'
                      )}
                    >
                      Room {room.room_name}
                    </button>
                  ))}
                </div>

                <div className="w-full lg:w-72">
                  <Input
                    placeholder="Highlight roll number..."
                    value={searchRoll}
                    onChange={(e) => setSearchRoll(e.target.value)}
                    leftIcon={<Search className="h-4 w-4" />}
                  />
                </div>
              </div>
            </Card>

            {/* Tables grid for selected room */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {activeRoom.tables.map((tbl) => {
                const grid = buildSeatGridFromOrder(tbl.seats || [], TABLE_ROWS, TABLE_COLS);
                return (
                  <Card key={tbl.table_no} padding="md">
                    <div className="mb-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center rounded-xl bg-brand-navy px-3 py-1 text-xs font-bold text-white">
                        Room {activeRoom.room_name} &bull; Table {tbl.table_no}
                      </span>
                      <span className="text-xs font-medium text-brand-subtext">
                        {(tbl.seats || []).filter(Boolean).length} / {TABLE_ROWS * TABLE_COLS} occupied
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {grid.map((rowArr, rIdx) =>
                        rowArr.map((roll, cIdx) => {
                          const dept = extractDeptCode(roll);
                          const isMatch =
                            normalizedQuery && roll.toLowerCase().includes(normalizedQuery);
                          return (
                            <div
                              key={`${rIdx}-${cIdx}`}
                              className={cn(
                                'rounded-xl border p-2 text-center transition-all',
                                roll
                                  ? getDeptBadgeClass(dept)
                                  : 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400',
                                isMatch && 'ring-2 ring-brand-navy scale-[1.04] shadow-md'
                              )}
                            >
                              <p className="text-[10px] font-semibold opacity-70">
                                R{rIdx + 1}C{cIdx + 1}
                              </p>
                              <p className="mt-0.5 truncate text-xs font-bold">
                                {roll || 'Empty'}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
