import { DEPT_BADGE_COLORS } from './constants';

const UPLOADS_BASE_URL = (import.meta.env.VITE_UPLOADS_BASE_URL || '/findseat-uploads').replace(/\/$/, '');

/**
 * Resolves profile image URLs returned by PHP backend (full LAN/localhost URLs or relative paths)
 * so they load reliably via the Vite proxy in dev and directly in production.
 */
export function resolveImageUrl(path?: string | null, cacheBuster?: number | string): string | null {
  if (!path || !path.trim()) return null;
  const trimmed = path.trim();

  let resolved = trimmed;
  // Rewrite backend /findseat1/findseat/uploads/... URLs through configured uploads base
  const uploadsMarker = '/uploads/';
  const markerIdx = trimmed.indexOf(uploadsMarker);
  if (markerIdx !== -1 && (trimmed.startsWith('http://') || trimmed.startsWith('https://'))) {
    const filename = trimmed.slice(markerIdx + uploadsMarker.length);
    resolved = `${UPLOADS_BASE_URL}/${filename}`;
  } else if (trimmed.startsWith('uploads/')) {
    resolved = `${UPLOADS_BASE_URL}/${trimmed.slice('uploads/'.length)}`;
  } else if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:')) {
    resolved = `${UPLOADS_BASE_URL}/${trimmed.replace(/^\/+/, '')}`;
  }

  if (cacheBuster && !resolved.startsWith('data:')) {
    const sep = resolved.includes('?') ? '&' : '?';
    return `${resolved}${sep}v=${cacheBuster}`;
  }
  return resolved;
}

/**
 * Formats YYYY-MM-DD (HTML date input) to DD/MM/YYYY (matching Android display & accepted by PHP upload_csv.php).
 */
export function formatDateToDisplay(isoDate: string): string {
  if (!isoDate) return '';
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(isoDate)) return isoDate;
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Converts DD/MM/YYYY to YYYY-MM-DD for HTML <input type="date" />.
 */
export function formatDateToIso(displayDate: string): string {
  if (!displayDate) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(displayDate)) return displayDate;
  const match = displayDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return '';
  return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
}

export function extractDeptCode(rollNo: string): string {
  if (!rollNo || rollNo.length < 6) return 'GEN';
  return rollNo.slice(4, 6);
}

export function getDeptBadgeClass(deptCode: string): string {
  if (!deptCode) return 'bg-slate-100 text-slate-600 border-slate-200';
  let hash = 0;
  for (let i = 0; i < deptCode.length; i++) {
    hash = (hash * 31 + deptCode.charCodeAt(i)) % DEPT_BADGE_COLORS.length;
  }
  return DEPT_BADGE_COLORS[Math.abs(hash) % DEPT_BADGE_COLORS.length];
}

export function parseTableSeatIndex(index: number, rows = 4, cols = 5): { row: number; col: number } {
  // Matches seating_generator.php even/odd interleaving order
  const even: Array<{ row: number; col: number }> = [];
  const odd: Array<{ row: number; col: number }> = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if ((r + c) % 2 === 0) even.push({ row: r, col: c });
      else odd.push({ row: r, col: c });
    }
  }
  const ordered = [...even, ...odd];
  return ordered[index] ?? { row: Math.floor(index / cols) + 1, col: (index % cols) + 1 };
}

export function buildSeatGridFromOrder(
  seats: string[],
  rows = 4,
  cols = 5
): string[][] {
  const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));
  seats.forEach((roll, idx) => {
    const pos = parseTableSeatIndex(idx, rows, cols);
    if (pos.row >= 1 && pos.row <= rows && pos.col >= 1 && pos.col <= cols) {
      grid[pos.row - 1][pos.col - 1] = roll || '';
    }
  });
  return grid;
}

export function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
