import { jsPDF } from 'jspdf';
import type { SeatingSessionData } from '../types';
import { buildSeatGridFromOrder } from '../utils/helpers';
import { TABLE_COLS, TABLE_ROWS } from '../utils/constants';

/**
 * Client-side PDF exporter matching Android ViewSeatsActivity's local PdfDocument behavior
 * (avoids the missing FPDF library and mismatched SQL columns in generate_pdf.php).
 */
export function exportSeatingToPdf(data: SeatingSessionData): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;

  data.assignments.forEach((room, roomIdx) => {
    if (roomIdx > 0) doc.addPage();

    // Header band
    doc.setFillColor(75, 180, 230);
    doc.rect(0, 0, pageWidth, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(`FIND MY SEAT — Room ${room.room_name}`, margin, 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(
      `Exam Date: ${data.examDate || '—'}   |   Session: ${data.session || '—'}   |   Upload ID: #${data.uploadId}`,
      margin,
      16.5
    );

    const tables = room.tables || [];
    const tableGapX = 8;
    const tableGapY = 10;
    const usableW = pageWidth - margin * 2;
    const tableW = (usableW - tableGapX) / 2;
    const startY = 30;
    const tableH = (pageHeight - startY - margin - tableGapY) / 2;

    tables.slice(0, 4).forEach((tbl, tIdx) => {
      const gridCol = tIdx % 2;
      const gridRow = Math.floor(tIdx / 2);
      const tx = margin + gridCol * (tableW + tableGapX);
      const ty = startY + gridRow * (tableH + tableGapY);

      // Table card border
      doc.setDrawColor(143, 191, 214);
      doc.setLineWidth(0.4);
      doc.setFillColor(240, 248, 255);
      doc.roundedRect(tx, ty, tableW, tableH, 2.5, 2.5, 'FD');

      // Table header
      doc.setFillColor(10, 37, 64);
      doc.roundedRect(tx, ty, tableW, 8, 2.5, 2.5, 'F');
      doc.rect(tx, ty + 4, tableW, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`Table ${tbl.table_no}`, tx + 4, ty + 5.6);

      const cellGrid = buildSeatGridFromOrder(tbl.seats || [], TABLE_ROWS, TABLE_COLS);
      const innerPad = 3;
      const gridTop = ty + 11;
      const cellW = (tableW - innerPad * 2) / TABLE_COLS;
      const cellH = (tableH - 14) / TABLE_ROWS;

      for (let r = 0; r < TABLE_ROWS; r++) {
        for (let c = 0; c < TABLE_COLS; c++) {
          const cx = tx + innerPad + c * cellW;
          const cy = gridTop + r * cellH;
          const roll = cellGrid[r][c];

          doc.setDrawColor(203, 224, 238);
          doc.setFillColor(roll ? 255 : 244, roll ? 255 : 248, roll ? 255 : 252);
          doc.rect(cx + 0.6, cy + 0.6, cellW - 1.2, cellH - 1.2, 'FD');

          doc.setTextColor(120, 144, 166);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6);
          doc.text(`R${r + 1}C${c + 1}`, cx + 1.8, cy + 3.4);

          doc.setTextColor(10, 37, 64);
          doc.setFont('helvetica', roll ? 'bold' : 'normal');
          doc.setFontSize(roll ? 7.2 : 6.5);
          doc.text(roll || 'Empty', cx + cellW / 2, cy + cellH / 2 + 1.8, {
            align: 'center',
            maxWidth: cellW - 2.4,
          });
        }
      }
    });

    // Footer
    doc.setTextColor(115, 134, 152);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(
      `Page ${roomIdx + 1} of ${data.assignments.length}  •  Generated via FIND MY SEAT Web`,
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );
  });

  const safeDate = (data.examDate || 'exam').replace(/[^0-9A-Za-z-]/g, '-');
  doc.save(`FindMySeat_${safeDate}_${data.session}_upload${data.uploadId}.pdf`);
}
